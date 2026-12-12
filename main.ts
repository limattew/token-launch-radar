#!/usr/bin/env node
// Launch Ledger entrypoint.
//
// Reads a frozen DefiLlama-style snapshot, asks lib/model.ts to score every
// pre-token protocol in it, and lays the results out the way the bounty
// harness expects: a ranked board.json, the dashboard's data.js payload,
// verbatim copies of dashboard/ and screenshots/, and a dossier.json built
// by the vendored make.fun library from those copies.
//
// Everything written here is a pure function of the snapshot bytes: no
// clocks, no randomness, no network. Two runs over the same input produce
// byte-identical output, which the harness checks by running us twice.

import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { boardIssue, buildRadar, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

// Caps the dossier builder is held to. Only the text cap shapes the bytes;
// the screenshot and dashboard caps merely refuse oversize inputs early.
const DOSSIER_TEXT_LIMIT = 65_536;
const SCREENSHOT_LIMITS = { max: 4, max_bytes: 512 * 1024 };
const DASHBOARD_LIMITS = { max_files: 400, max_bytes: 4 * 1024 * 1024 };

const HERE = dirname(fileURLToPath(import.meta.url));

interface Options {
  snapshotPath: string;
  outputDir: string;
}

/** Pull --input out of argv; everything else about the run comes from env. */
function readOptions(argv: string[]): Options {
  let snapshotPath = 'input/snapshot.json';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--input') {
      const next = argv[i + 1];
      if (next === undefined) throw new Error('--input needs a path after it');
      snapshotPath = next;
      i++;
    } else if (arg.startsWith('--input=')) {
      snapshotPath = arg.slice('--input='.length);
    } else {
      throw new Error(`unrecognised argument: ${arg}`);
    }
  }
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? 'out';
  return { snapshotPath: resolve(snapshotPath), outputDir: resolve(outputDir) };
}

/** Copy every regular file of a flat asset folder; returns how many landed. */
function mirrorFolder(fromDir: string, toDir: string): number {
  mkdirSync(toDir, { recursive: true });
  const names = readdirSync(fromDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
  for (const name of names) copyFileSync(join(fromDir, name), join(toDir, name));
  return names.length;
}

function run(): void {
  const { snapshotPath, outputDir } = readOptions(process.argv.slice(2));

  const snapshot = parseSnapshot(readFileSync(snapshotPath, 'utf8'));
  const { board, radar } = buildRadar(snapshot);

  // Refuse to publish a board the gate would refuse: watchlist coverage,
  // rank integrity, descending implied values, farm-step shapes.
  const problem = boardIssue(board, snapshot);
  if (problem !== null) throw new Error(`board failed its own gate: ${problem}`);

  mkdirSync(outputDir, { recursive: true });

  // The board file carries a small header drawn from the model's own
  // bookkeeping, then the ranked rows the scorer reads.
  const lanes = radar.lanes;
  const boardDoc = {
    title: 'Token Launch Radar — Launch Ledger',
    subtitle: `model ${radar.model_version} · snapshot ${radar.as_of} · ${radar.source} · every term fitted and held-out tested`,
    notes: [
      `${lanes.total} protocols accounted: ${lanes.ranked} pre-token ranked by expected launch value, ${lanes.live} live-token listed apart, ${lanes.set_aside} set aside (${lanes.aside_structural} structural, ${lanes.aside_cex} exchanges, ${lanes.aside_versioned} versioned, ${lanes.aside_below_floor} below the floor).`,
      `Held-out evidence: walk-forward value miss ×${radar.evidence.wf_miss.toFixed(3)} (naive ×${radar.evidence.wf_baseline_miss.toFixed(3)}), odds AUC ${radar.evidence.odds_cv_auc.toFixed(3)} CV / ${radar.evidence.odds_wf_auc.toFixed(3)} walk-forward, Brier ${radar.evidence.odds_wf_brier.toFixed(3)}; ${radar.evidence.self_checks.passed}/${radar.evidence.self_checks.total} runtime self-checks passed.`,
      `Expected launch value = launch value × 12-month launch odds. Launch value blends a Huber log-log curve with peer neighbours; odds read size, age, momentum and whether a sibling brand already trades a token.`,
      `Verdicts price a standard farm ($7,500, 12 weeks) against a $${radar.evidence.farm_wage_bar}/h net wage bar: FARM clears it, MARGINAL prints its path to the bar, WAIT and SKIP sit out. Dataset sha256 ${radar.integrity.dataset_sha256.slice(0, 16)}….`,
    ],
    model_version: radar.model_version,
    as_of: radar.as_of,
    rows: board,
  };
  writeFileSync(join(outputDir, 'board.json'), `${JSON.stringify(boardDoc, null, 2)}\n`);

  // The dashboard is a static page; its numbers arrive through this script.
  writeFileSync(join(outputDir, 'data.js'), dataScript(radar));

  const pageFiles = mirrorFolder(join(HERE, 'dashboard'), join(outputDir, 'dashboard'));
  const shotFiles = mirrorFolder(join(HERE, 'screenshots'), join(outputDir, 'screenshots'));

  // The dossier is derived from the copies just written, so what the judge
  // reads and what the scorer rebuilds cannot drift apart.
  const dossierBytes = buildDossier(outputDir, {
    text_max_bytes: DOSSIER_TEXT_LIMIT,
    screenshots: SCREENSHOT_LIMITS,
    dashboard: DASHBOARD_LIMITS,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);

  const top = board[0]!;
  console.log(
    `launch-ledger: ${snapshot.protocols.length} protocols in, ${board.length} ranked ` +
      `(${radar.watchlist_size} watchlist, ${radar.early_size} early), ` +
      `leader ${top.name} at $${top.implied_value_usd.toLocaleString('en-US')}; ` +
      `wrote board.json, data.js, dashboard/ (${pageFiles} files), ` +
      `screenshots/ (${shotFiles} images), dossier.json (${dossierBytes.length} bytes)`,
  );
}

try {
  run();
} catch (err) {
  console.error(`launch-ledger: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
