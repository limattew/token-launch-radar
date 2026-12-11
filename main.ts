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
      `${lanes.total} protocols audited. ${lanes.ranked} qualified for the actionable pre-token ranking: ${radar.evidence.composition.watchlist} watchlist + ${radar.evidence.composition.off_list} off-list ≥$50M TVL + ${radar.evidence.composition.early} early $10–50M; ${lanes.live} live-token listed apart; ${lanes.set_aside} set aside. Odds universe audit: ${radar.evidence.universe_audit.rows[1]!.n} dated rows (${radar.evidence.universe_audit.rows[1]!.pos} token / ${radar.evidence.universe_audit.rows[1]!.neg} pre-token) train every odds model; ${radar.evidence.universe_audit.rows[3]!.n} scored (${radar.evidence.universe_audit.rows[3]!.pos}/${radar.evidence.universe_audit.rows[3]!.neg}); ${radar.evidence.universe_audit.rows[4]!.n} dated rows excluded from scoring (${radar.evidence.universe_audit.excluded_breakdown.map((r) => `${r.step.split(' (')[0]} ${r.n} (${r.pos}/${r.neg})`).join('; ')}); ${radar.evidence.universe_audit.rows[2]!.n} undated rows excluded before training. Estimand: ${radar.evidence.universe_audit.estimand} Asymmetry, disclosed: ${radar.evidence.universe_audit.asymmetry.token_would_fail_pretoken_gate} of ${radar.evidence.universe_audit.rows[3]!.pos} included token rows would fail the pre-token gate (${radar.evidence.universe_audit.asymmetry.token_below_floor} below $10M, ${radar.evidence.universe_audit.asymmetry.token_versioned} versioned) — realized outcomes kept as positive evidence — while ${radar.evidence.universe_audit.asymmetry.pretoken_excluded_gate} pre-token rows are excluded by that gate. ${radar.evidence.universe_audit.scoring_note} WF split inside the universe: train ${radar.evidence.universe_audit.wf_split.train_n} (${radar.evidence.universe_audit.wf_split.train_pos}/${radar.evidence.universe_audit.wf_split.train_neg}), test ${radar.evidence.universe_audit.wf_split.test_n} (${radar.evidence.universe_audit.wf_split.test_pos}/${radar.evidence.universe_audit.wf_split.test_neg}).`,
      `Ledger-8 gates: value ships only if WF ≤×${radar.evidence.value_gate.wf} and CV ≤×${radar.evidence.value_gate.cv}; a family odds trial ships only if, on the ${radar.evidence.odds_universe.n}-row universe, WF AUC ≥ comparator −${radar.evidence.odds_gate8.cv_auc_allowance}, WF Brier ≤ comparator +${radar.evidence.odds_gate8.cv_brier_allowance}, CV AUC ≥ comparator +0.015, CV Brier ≤ comparator −0.005 (comparator WF ${radar.evidence.odds_gate8.base_wf_auc.toFixed(3)}/${radar.evidence.odds_gate8.base_wf_brier.toFixed(3)}, CV ${radar.evidence.odds_gate8.base_cv_auc.toFixed(3)}/${radar.evidence.odds_gate8.base_cv_brier.toFixed(3)}). Shipped value (uncapped): WF ×${radar.evidence.wf_miss.toFixed(3)} / CV ×${radar.evidence.cv_miss.toFixed(3)} (naive WF ×${radar.evidence.wf_baseline_miss.toFixed(3)}). P80 cap tested, rejected (high-mcap WF ×7.966→×9.375, CV ×3.793→×3.845); the $${(radar.evidence.p80_reference.cap_usd / 1e6).toFixed(1)}M P80 stays a reference line, ${radar.evidence.p80_reference.above_n} rows above it flagged. Peer blend same-sample recheck (n=${radar.evidence.peer_same_sample.n}): pooled median ×${radar.evidence.peer_same_sample.curve_miss.toFixed(3)}→×${radar.evidence.peer_same_sample.blend_miss.toFixed(3)}; subgroup medians move the other way, CV ×${radar.evidence.peer_same_sample.cv_curve_miss.toFixed(3)}→×${radar.evidence.peer_same_sample.cv_blend_miss.toFixed(3)} is the disclosed price; blend kept on the pooled WF median. Low-n_eff fallback: ${radar.evidence.peer_fallback.note}.`,
      `Shipped odds: ${radar.evidence.odds_shipped8} (${radar.evidence.odds_chosen}); universe WF AUC ${radar.evidence.odds_wf_auc.toFixed(3)} / Brier ${radar.evidence.odds_wf_brier.toFixed(3)}, CV ${radar.evidence.odds_cv_auc.toFixed(3)}/${radar.evidence.odds_cv_brier.toFixed(3)}. Family = brand stem; sibling presence/rate/mcap/count computed train-only / expanding-window, no row reads its own label. Paired WF ablation (identical rows/split, cohort-stratified bootstrap): ${radar.evidence.family_ablation.map((r) => `${r.pair}: AUC ${r.auc_with.toFixed(3)}/${r.auc_without.toFixed(3)}, ΔAUC ${r.d_auc >= 0 ? '+' : ''}${r.d_auc.toFixed(3)} [${r.lo.toFixed(3)}, ${r.hi.toFixed(3)}], ΔBrier ${r.d_brier.toFixed(3)} [${r.b_lo.toFixed(3)}, ${r.b_hi.toFixed(3)}]${r.gain_retained === null ? '' : `, gain retained ${(r.gain_retained * 100).toFixed(0)}%`}`).join('; ')}. Strict as-of: ${radar.evidence.family_asof.rule} Strict WF ${radar.evidence.family_asof.strict_wf_auc.toFixed(3)}/${radar.evidence.family_asof.strict_wf_brier.toFixed(3)} vs shipped-regime ${radar.evidence.family_asof.shipped_wf_auc.toFixed(3)}/${radar.evidence.family_asof.shipped_wf_brier.toFixed(3)} — the WF family gain does not survive strict as-of; it is a snapshot-date signal, valid at the board prediction point, and WF ${radar.evidence.family_asof.shipped_wf_auc.toFixed(3)} is bounded below by strict ${radar.evidence.family_asof.strict_wf_auc.toFixed(3)}. WF calibration (n=${radar.evidence.wf_calibration.n}): climatology Brier ${radar.evidence.wf_calibration.baseline_brier.toFixed(3)} at base rate ${radar.evidence.wf_calibration.base_rate.toFixed(3)}; shipped Brier ${radar.evidence.wf_calibration.shipped.brier.toFixed(3)}, Brier skill ${radar.evidence.wf_calibration.shipped.bss >= 0 ? '+' : ''}${radar.evidence.wf_calibration.shipped.bss.toFixed(3)}, recalibration intercept ${radar.evidence.wf_calibration.shipped.intercept.toFixed(3)} / slope ${radar.evidence.wf_calibration.shipped.slope.toFixed(3)} (descriptive, never fed back); comparator skill ${radar.evidence.wf_calibration.comparator.bss.toFixed(3)}. Against the pre-2024 train climatology (${radar.evidence.wf_calibration.train_climatology_brier.toFixed(3)}) shipped skill would read ${radar.evidence.wf_calibration.shipped_bss_vs_train_climatology >= 0 ? '+' : ''}${radar.evidence.wf_calibration.shipped_bss_vs_train_climatology.toFixed(3)} — not the headline, since it prices the train/test regime shift as skill. Symmetric-gate sensitivity (n=${radar.evidence.symmetric_gate.n}): shipped WF ${radar.evidence.symmetric_gate.shipped_wf_auc.toFixed(3)}/${radar.evidence.symmetric_gate.shipped_wf_brier.toFixed(3)} vs no-family ${radar.evidence.symmetric_gate.base_wf_auc.toFixed(3)}/${radar.evidence.symmetric_gate.base_wf_brier.toFixed(3)} — the family gain survives the symmetric mask. Cohorts (shipped AUC / family ΔAUC): ${radar.evidence.cohort_family.filter((c) => ['2023', '2024', '2025', '2026'].includes(c.cohort)).map((c) => `${c.cohort} n=${c.n} ${c.auc === null ? 'n/a' : c.auc.toFixed(3)} Δ${c.d_auc === null ? 'n/a' : `${c.d_auc >= 0 ? '+' : ''}${c.d_auc.toFixed(3)}`}`).join('; ')} — 2023 weak, lift concentrated in 2025–2026, pooled WF regime-dependent; stem-shuffle placebo fails (WF 0.599). Formula recompute: ${radar.evidence.recompute.ok_n}/${radar.evidence.recompute.n}. Range honesty: CV P25–P75 ${(radar.evidence.range_honesty.cv.p25_p75 * 100).toFixed(1)}% / P10–P90 ${(radar.evidence.range_honesty.cv.p10_p90 * 100).toFixed(1)}%; WF ${(radar.evidence.range_honesty.wf.p25_p75 * 100).toFixed(1)}% / ${(radar.evidence.range_honesty.wf.p10_p90 * 100).toFixed(1)}% (outer band under-covers). Top-25 stability ${radar.evidence.rank_stability.mean_overlap.toFixed(2)}/25. Terms survived: value ${radar.evidence.terms_survived.value.survived}/${radar.evidence.terms_survived.value.total}, odds ${radar.evidence.terms_survived.odds.survived}/${radar.evidence.terms_survived.odds.total}.`,
      `Score = tokenization propensity score for 12-month planning × conditional median launch value. The propensity is a relative prioritization signal, not a validated forward launch probability: the label is token presence at the snapshot (mcap, gecko_id or symbol recorded), there are no launch dates, and WF/CV validate snapshot-token classification. Point estimates use the median-optimal ×1.0 scale. Farm frame: ${radar.evidence.farm_frame.note}. Allocation scenarios (FARM counts): ${radar.evidence.farm_allocation.map((a) => `${(a.allocation * 100).toFixed(0)}% → ${a.farm_n}`).join(', ')}; the 10% base is a scenario assumption, not a measured allocation. Propensity sensitivity (×0.5 / ×1 / ×1.5): FARM ${radar.evidence.farm_sensitivity.map((s) => s.farm_n).join(' / ')} — halving propensity leaves no FARM row, so read FARM as clears-the-bar under stated assumptions. In the farm frame propensity is a risk gate (≥25%) and sizing input; returns come from wage arithmetic after gas and ${(radar.evidence.carry_rate * 100).toFixed(0)}%/yr carry against the $${radar.evidence.farm_wage_bar}/h bar. MARGINAL rows print their wage gap and path to the bar. Actions: Participate, Explore, Monitor, Deprioritize.`,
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
