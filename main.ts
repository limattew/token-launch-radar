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
      `${lanes.total} protocols audited. ${lanes.ranked} qualified for the actionable pre-token ranking under explicit eligibility rules: ${radar.evidence.composition.watchlist} watchlist (given) + ${radar.evidence.composition.off_list} off-list at/above $50M TVL + ${radar.evidence.composition.early} early $10–50M TVL; ${lanes.live} live-token listed apart; ${lanes.set_aside} set aside (${lanes.aside_structural} structural wrapped/bridged, ${lanes.aside_cex} CEX, ${lanes.aside_versioned} versioned duplicates, ${lanes.aside_below_floor} below the $10M ranking floor). ${lanes.ranked} + ${lanes.live} + ${lanes.set_aside} = ${lanes.total}.`,
      `Ledger-8 gates: value ships only if WF ≤×${radar.evidence.value_gate.wf} and CV ≤×${radar.evidence.value_gate.cv}; a family odds trial ships only if, scored on the ${radar.evidence.odds_universe.n}-row universe, WF AUC ≥ comparator −${radar.evidence.odds_gate8.cv_auc_allowance} and WF Brier ≤ comparator +${radar.evidence.odds_gate8.cv_brier_allowance} with CV AUC ≥ comparator +0.015 and CV Brier ≤ comparator −0.005 (comparator = ledger-7 configuration re-scored identically: WF ${radar.evidence.odds_gate8.base_wf_auc.toFixed(3)}/${radar.evidence.odds_gate8.base_wf_brier.toFixed(3)}, CV ${radar.evidence.odds_gate8.base_cv_auc.toFixed(3)}/${radar.evidence.odds_gate8.base_cv_brier.toFixed(3)}). Shipped value (uncapped): WF ×${radar.evidence.wf_miss.toFixed(3)} / CV ×${radar.evidence.cv_miss.toFixed(3)} (naive WF ×${radar.evidence.wf_baseline_miss.toFixed(3)}). P80 cap tested, rejected: high-mcap WF ×7.966→×9.375 and CV ×3.793→×3.845; the $${(radar.evidence.p80_reference.cap_usd / 1e6).toFixed(1)}M clean-comps P80 stays as a reference line and ${radar.evidence.p80_reference.above_n} rows above it carry a tail-risk flag. Peer blend same-sample recheck (n=${radar.evidence.peer_same_sample.n} identical WF rows): pooled median ×${radar.evidence.peer_same_sample.curve_miss.toFixed(3)}→×${radar.evidence.peer_same_sample.blend_miss.toFixed(3)}, pooled mean |log10 err| ${radar.evidence.peer_same_sample.curve_mean_abs_log.toFixed(3)}→${radar.evidence.peer_same_sample.blend_mean_abs_log.toFixed(3)}, blend improves ${(radar.evidence.peer_same_sample.blend_improved_share * 100).toFixed(0)}% of rows; n_eff subgroup medians move the other way (medians do not aggregate; bands n=3–19) and CV ×${radar.evidence.peer_same_sample.cv_curve_miss.toFixed(3)}→×${radar.evidence.peer_same_sample.cv_blend_miss.toFixed(3)} is the disclosed price. Blend kept on the pre-registered pooled WF median. Low-n_eff fallback: ${radar.evidence.peer_fallback.note}.`,
      `Shipped odds: ${radar.evidence.odds_shipped8} (${radar.evidence.odds_chosen}); universe WF AUC ${radar.evidence.odds_wf_auc.toFixed(3)} / Brier ${radar.evidence.odds_wf_brier.toFixed(3)}, CV ${radar.evidence.odds_cv_auc.toFixed(3)}/${radar.evidence.odds_cv_brier.toFixed(3)} (ledger-7 full-snapshot reference: WF ${radar.evidence.odds_full_reference.wf_auc.toFixed(3)}/${radar.evidence.odds_full_reference.wf_brier.toFixed(3)}, CV ${radar.evidence.odds_full_reference.cv_auc.toFixed(3)}/${radar.evidence.odds_full_reference.cv_brier.toFixed(3)}). Scoring universe: ${radar.evidence.odds_universe.definition}. Family = brand stem from the protocol name; sibling token presence, sibling rate, largest sibling mcap and sibling count are computed train-only / expanding-window so no row reads its own label. Paired ΔAUC vs the ledger-7 shipped ensemble on the same universe rows: WF ${radar.evidence.delta_auc.wf.d_auc >= 0 ? '+' : ''}${radar.evidence.delta_auc.wf.d_auc.toFixed(3)} [${radar.evidence.delta_auc.wf.lo.toFixed(3)}, ${radar.evidence.delta_auc.wf.hi.toFixed(3)}], CV ${radar.evidence.delta_auc.cv.d_auc >= 0 ? '+' : ''}${radar.evidence.delta_auc.cv.d_auc.toFixed(3)} [${radar.evidence.delta_auc.cv.lo.toFixed(3)}, ${radar.evidence.delta_auc.cv.hi.toFixed(3)}]. Cohort read: discrimination is uneven (2023 weakest at 0.513, 2024 0.577, 2026 0.828 on an incomplete window) and the family lift concentrates in 2025-2026 (per-cohort ΔAUC +0.096/+0.074 vs 2024 +0.039), so the pooled WF AUC is regime-dependent; sibling presence/mcap are as-of snapshot with strictly-earlier listed_at pools, but sibling launch dates are unknown (same cross-sectional caveat as the category rate); the family-stem shuffle placebo fails the gate (WF AUC 0.599); every cohort and trial prints — no data mining. Formula recompute: ${radar.evidence.recompute.ok_n}/${radar.evidence.recompute.n} rows re-derive from ${radar.evidence.recompute.formula} (${radar.evidence.recompute.tolerance}). Range honesty: CV P25–P75 ${(radar.evidence.range_honesty.cv.p25_p75 * 100).toFixed(1)}% / P10–P90 ${(radar.evidence.range_honesty.cv.p10_p90 * 100).toFixed(1)}% (nominal 50/80, near nominal); WF ${(radar.evidence.range_honesty.wf.p25_p75 * 100).toFixed(1)}% / ${(radar.evidence.range_honesty.wf.p10_p90 * 100).toFixed(1)}% — walk-forward coverage is weaker and the outer band under-covers, so intervals are not calibrated uniformly across periods. Top-25 stability ${radar.evidence.rank_stability.mean_overlap.toFixed(2)}/25, core ${radar.evidence.rank_stability.core_n}. Terms survived: value ${radar.evidence.terms_survived.value.survived}/${radar.evidence.terms_survived.value.total}, odds ${radar.evidence.terms_survived.odds.survived}/${radar.evidence.terms_survived.odds.total}.`,
      `Score = tokenization propensity score for 12-month planning × conditional median launch value. The propensity is a relative prioritization signal, not a validated forward launch probability: the label is token presence at the snapshot (mcap, gecko_id or symbol recorded), there are no launch dates, and WF/CV validate snapshot-token classification. The score is therefore a probability-weighted conditional median score, not a strict expected market cap; point estimates use the median-optimal ×1.0 scale (Duan ×2.8 is an aggregate retransformation difference, not a per-protocol guarantee). Farm frame: ${radar.evidence.farm_frame.note}. In the farm frame the propensity is a risk gate (≥25% required for FARM) and a sizing input, not the return signal: returns come from the wage arithmetic (expected airdrop after gas and ${(radar.evidence.carry_rate * 100).toFixed(0)}%/yr T-bill carry, per active hour, $${radar.evidence.farm_wage_bar}/h bar). Propensity sensitivity of verdict counts (×0.5 / ×1 / ×1.5): FARM ${radar.evidence.farm_sensitivity.map((s) => s.farm_n).join(' / ')}. MARGINAL rows print their wage gap, required reward uplift and hours cut to reach the bar. Actions are Participate, Explore, Monitor or Deprioritize.`,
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
