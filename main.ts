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
      `${lanes.total} protocols accounted: ${lanes.ranked} pre-token protocols ranked by implied launch value; ${lanes.live} live-token protocols listed apart.`,
      `${lanes.set_aside} protocols set aside (${lanes.aside_structural} structural, ${lanes.aside_cex} centralised exchanges, ${lanes.aside_versioned} versioned duplicates, ${lanes.aside_below_floor} below the ranking floor).`,
      `Held-out evidence: walk-forward value miss ×${radar.evidence.wf_miss.toFixed(3)} (naive ×${radar.evidence.wf_baseline_miss.toFixed(3)}; median-optimal retransformation scale plus a local peer blend, both scored in the dashboard evidence), walk-forward odds AUC ${radar.evidence.odds_wf_auc.toFixed(3)} / Brier ${radar.evidence.odds_wf_brier.toFixed(3)} (shipped odds model: ${radar.evidence.odds_chosen}; every ledger-6 trial — smearing grid, peer blends, decay half-lives, chain-rate feature — and the rolling-cohort diagnostics are printed in the dashboard evidence), ${radar.evidence.self_checks.passed}/${radar.evidence.self_checks.total} runtime self-checks passed.`,
      `Score = token propensity (12-month planning window) × conditional median launch value, with structural haircuts where a category's own record warrants one. The propensity label is token presence at the snapshot (mcap, gecko_id or symbol recorded); with no launch dates in the snapshot, the 12-month figure is a planning-window propensity, not a probability validated against realized 12-month launches — the walk-forward/CV scores validate snapshot-token classification. The point estimate targets the median-optimal scale, so scores are a probability-weighted median score, not a strict expected market cap, and read conservative against a mean-targeted (Duan ×2.82) estimate; ×2.8 is an aggregate retransformation difference, not a per-protocol guarantee. Each row also carries a farmer action: Participate, Explore, Monitor or Deprioritize.`,
      `Data integrity: dataset sha256 ${radar.integrity.dataset_sha256.slice(0, 16)}…, build ${radar.integrity.build_sha256.slice(0, 16)}…, model ${radar.model_version}, snapshot ${radar.as_of}, ${radar.evidence.self_checks.passed}/${radar.evidence.self_checks.total} runtime self-checks (${radar.integrity.checks_scope}); hashes are computed at runtime and re-verified through a JSON round-trip before any board is written.`,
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
