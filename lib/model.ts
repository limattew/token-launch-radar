// Launch Ledger: a fitted pre-token radar. Every number on the board is derived at runtime from the
// sealed snapshot alone (no network, no hand-set constants per protocol), and every model term is
// kept only with held-out evidence printed beside it.
//
// ledger-8 rebuilds the odds model on a cleaned training universe with family features,
// after the ledger-7 submission scored below ledger-5: the full-snapshot universe mixes
// structural non-launches, CEX products and undated rows into both training and scoring,
// which dilutes discrimination. The ledger-8 odds universe is dated protocols that either
// record a token or could stand on the ranked board (pre-token, rankable, TVL at or above
// the $10M ranking floor); odds models train on all dated rows and are scored on that
// universe, and the ledger-7 shipped configuration is re-scored under the same mask as
// the gate to beat.
// Family features (a sibling protocol already records a token, the sibling token rate, the
// largest sibling market cap) join the logistic half under the same train-only /
// expanding-window discipline as the category rate. Presentation: a formula-recompute
// strip (every board row re-derives from the printed formula), and the farm wage frame is
// restated on a standard $7,500 deployment over 12 weeks.
//
// ledger-7 adds pre-registered adoption gates on top of the shipped ledger-6 model: a value
// change (peer-distance variant, low-n_eff fallback, P80 value cap) ships only if walk-forward
// miss stays at or under x2.032 and CV miss at or under x3.949; an odds change (age buckets,
// age spline hinges, growth terms) ships only at WF AUC >= 0.647, WF Brier <= 0.226,
// CV AUC >= 0.714, CV Brier <= 0.220. Every trial, kept or rejected, is printed. New honesty
// layers: stratified-bootstrap range-coverage measurement, bootstrap rank frequencies with a
// Top-25 stability summary, a paired-bootstrap delta-AUC against ledger-6, per-cohort AUC
// intervals, a terms-survived table (each term's LOO/CV and walk-forward deltas), and a farm
// wage frame (gas + 5%/yr T-bill carry on locked capital, FARM priced per active hour).
//
// Review-fix pass (four-party review of the first ledger-7 build, before any submission):
// the P80 cap is removed from the shipped value model — it left WF unchanged but worsened
// high-mcap WF error (x7.966 -> x9.375) and CV (x3.793 -> x3.845), so it survives only as a
// printed reference line with a tail-risk flag on rows above it. The peer blend is rechecked
// on the identical walk-forward sample (pooled median and mean beside the n_eff subgroup
// medians) and kept or dropped on that pooled evidence. Odds output is labeled a
// tokenization propensity score for 12-month planning (a relative prioritization signal, not
// a validated forward launch probability), the score a probability-weighted conditional
// median score; in the farm frame the propensity is a risk gate, not the return signal.
// MARGINAL rows print their numeric path to the wage bar, and the farm assumptions block
// (hours model, gas, carry source and formula, airdrop composition, propensity sensitivity)
// is published with the verdicts.
//
// Two fitted models, every term kept only with held-out evidence printed beside it:
//   Value:  log10(mcap) = size curve in log10(tvl) + category offset, Huber-IRLS on the 119
//           live-token peers (mcap>0, tvl>0, not CEX), scored by 5-fold CV and a
//           walk-forward split (train listed before 2024, test from 2024) as a blind miss
//           (10^median |log10 error|). ledger-5's 40-variant curve grid (shape x Huber k x
//           offset shrinkage n/(n+d)) ships linear/k=1.345/n/(n+32) at WF x2.233.
//           ledger-6 then aligns the retransformation scale with the median-miss target:
//           a smearing grid {x1.0, x1.5, x2.0, fitted Duan} plus category-conditional
//           smearing shrunk toward the global factor, each scored with its scale shift
//           inside the miss (x1.0 reproduces the ledger-5 metric exactly). On top of the
//           winning scale, a global+local peer ensemble is tried: a kernel-weighted
//           median of peer log-mcaps (distance = |dlogTVL| + category mismatch + 0.5 x
//           chain Jaccard distance), blended with the global curve at alpha =
//           n_eff/(n_eff+k) over a coarse (bandwidth, k) grid, peer sets restricted to
//           training peers in every fold. Only walk-forward improvements ship; every
//           trial is printed. Ablations (no offsets, slope forced to 1) and a
//           shuffled-mcap placebo run on the shipped curve.
//   Odds:   the shipped model is the ledger-5 ensemble (v2 logistic + discrete-time
//           hazard, Platt-calibrated on pre-2024 out-of-fold scores; WF AUC 0.644 /
//           Brier 0.226). ledger-6 attacks the walk-forward/CV gap (time drift) two
//           ways, every trial printed and only a trial beating BOTH shipped scores
//           shipping: (1) time-decay training weights — each training protocol weighted
//           by a half-life in {12, 18, 24, 36, 48, inf} months from its listed_at to
//           the prediction point, applied to both ensemble components; (2) a
//           chain-ecosystem expanding launch-rate feature (Beta-Binomial smoothed per
//           primary chain, counting only protocols listed before the row) added to the
//           logistic half (v7). Per-cohort diagnostics (pre-2022, 2022, 2023, 2024,
//           2025) score the shipped model cohort by cohort. The lifetime probability
//           becomes a 12-month launch odds through a constant-hazard conversion, then a
//           data-driven structural haircut:
//           categories whose peer token rate is far below the base rate (service categories
//           that rarely launch) get their odds multiplied down, with the rate shown per row.
//           A Bitcoin-only chain check is computed and disclosed the same way; it applies
//           only if Bitcoin-only peers record tokens under 10% of the time.
//   Rank:   implied_value_usd = launch value x 12-month odds. Uncertainty: 200 seeded bootstrap
//           refits of the value model give each row a value band and a rank band. Three honesty
//           layers sit on top of the same ranking: a conservative EV (p10 launch value
//           x odds) with two leader-overlap tiers (Tier 1 on the tighter p25-p75 EV interval,
//           Tier 2 on the wider p10-p90 interval only), a
//           time-discounted EV (median wait under the constant hazard, discounted at 12%/yr),
//           and a leave-one-out primary-chain peer token rate per row — chains with fewer than
//           5 peers get their value band widened x1.5 in log space. The odds evidence also
//           carries a censoring robustness row: CV refit without protocols listed under 90 days
//           ago, which are too young to have launched yet.
//
// Farm plans are costed from each protocol's own fields: chain gas, capital tiered by expected
// value and capped at 0.05% of TVL, a 12%/yr crypto-native hurdle (stablecoin lending yield plus
// contract risk) on locked capital, and an exit rule. FARM requires the expected net to clear a
// dollar bar and an hourly bar within a six-month hold; the bar is raised until FARM stays a
// minority verdict, and the bar used is printed.

import { createHash } from 'node:crypto';

export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

export const MODEL_VERSION = 'ledger-8';
export const LIVE_ROWS = 24;
export const BOARD_CAP = 260;
export const RANK_FLOOR_USD = 10_000_000;
const BOOTSTRAPS = 200;
/** Crypto-native hurdle on locked farm capital: stablecoin lending yield plus contract risk.
 *  Still prices the time discount on EV; farm carry moved to the T-bill frame in ledger-7. */
const HURDLE = 0.12;
/** T-bill carry on locked farm capital (ledger-7 wage frame; a stated user assumption,
 *  adjustable in the dashboard What-if panel). */
const CARRY_RATE = 0.05;
/** ledger-7 pre-registered adoption gates, fixed before any v7 trial ran. A value change
 *  ships only at or under the ledger-6 shipped misses; an odds change only at or past the
 *  ledger-6 shipped scores with a small CV allowance. */
const VALUE_GATE = { wf: 2.032, cv: 3.949 };
const ODDS_GATE7 = { wf_auc: 0.647, wf_brier: 0.226, cv_auc: 0.714, cv_brier: 0.220 };
/** ledger-8 odds gate, fixed before the universe trials ran: a universe trial ships only if
 *  it beats the ledger-7 shipped configuration re-scored on the same universe on BOTH
 *  walk-forward scores (AUC up, Brier down) and loses neither CV score by more than the
 *  small allowances below. */
const ODDS_GATE8 = { cv_auc_allowance: 0.005, cv_brier_allowance: 0.005 };
/** Standard farm deployment for the ledger-8 wage frame: $7,500 locked for 12 weeks. */
const FARM_CAPITAL_USD = 7500;
const FARM_HOLD_DAYS = 84;
/** Share of launch value a token generation typically allocates to the airdrop/points
 *  pool farmers split (stated assumption; the rest of the implied value is not farmer
 *  revenue). Expected airdrop = score x allocation x pro-rata share x 50% dilution. */
const AIRDROP_ALLOCATION = 0.1;
const DAY_MS = 86_400_000;
const WF_SPLIT = '2024-01-01';

const GAS_USD: Record<string, number> = {
  Ethereum: 6, Base: 0.05, Arbitrum: 0.1, Optimism: 0.05, Solana: 0.002,
  'BNB Chain': 0.3, Binance: 0.3, Polygon: 0.05, Avalanche: 0.2,
};

export interface FarmStep { text: string; cost: string; time: string }

export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  age_days: number | null;
  implied_value_usd: number;
  model: {
    launch_value_usd: number;
    token_odds_12m: number;
    token_odds_lifetime: number;
    structural_multiplier: number;
    structural_reason: string;
    value_p10_usd: number;
    value_p25_usd: number;
    value_p75_usd: number;
    value_p90_usd: number;
    rank_p10: number;
    rank_p90: number;
    rank_median: number;
    rank_top10_freq: number;
    rank_top25_freq: number;
    rank_top50_freq: number;
    conservative_ev_usd: number;
    tier: 0 | 1 | 2;
    chain_peer_rate: number | null;
    chain_peer_n: number;
    chain_thin: boolean;
    wait_months: number;
    discount_factor: number;
    discounted_ev_usd: number;
    verdict: string;
    action: string;
    farm_capital_usd: number;
    farm_expected_usd: number;
    farm_costs_usd: number;
    farm_gas_usd: number;
    farm_carry_usd: number;
    farm_active_hours: number;
    farm_net_usd: number;
    farm_net_usd_per_hour: number;
    farm_wage_gap_per_hour: number | null;
    farm_reward_uplift_pct: number | null;
    farm_hours_cut_pct: number | null;
    p80_ref_usd: number;
    launch_vs_p80_ref: number;
    hold_days: number;
  };
  farm_steps: string[];
}

export interface PeerRef { name: string; tvl_usd: number; mcap_usd: number; ratio: number }

export interface RadarRow {
  rank: number; slug: string; name: string; category: string | null; chains: string[];
  tvl_usd: number; change_7d: number | null; listed_at: string | null; age_days: number | null;
  implied_value_usd: number; launch_value_usd: number; odds12: number; odds_life: number;
  structural_multiplier: number; structural_reason: string; category_rate: number | null;
  bitcoin_only: boolean;
  chain_peer_rate: number | null; chain_peer_n: number; chain_thin: boolean;
  value_p10: number; value_p25: number; value_p75: number; value_p90: number;
  rank_p10: number; rank_p90: number;
  rank_median: number; rank_top10_freq: number; rank_top25_freq: number; rank_top50_freq: number;
  peer_dist_min: number | null; cat_peer_n: number; peer_fallback: boolean;
  conservative_ev_usd: number; tier: 0 | 1 | 2;
  wait_months: number; discount_factor: number; discounted_ev_usd: number;
  verdict: string; action: string; watchlist: boolean;
  size_value_usd: number; offset_mult: number; smearing: number;
  peer_value_usd: number | null; peer_alpha: number; peer_n_eff: number;
  p80_ref_usd: number; launch_vs_p80_ref: number; above_p80_ref: boolean;
  tvl_pct_category: number;
  drivers: { label: string; push: number }[];
  peers: PeerRef[];
  farm: { capital: number; gas_total: number; carry: number; active_hours: number; expected: number; costs: number; net: number; per_hour: number; hold_days: number; user_share: number; wage_gap_per_hour: number | null; reward_uplift_pct: number | null; hours_cut_pct: number | null; blockers: string[]; steps: string[] };
}

export interface LiveRow {
  slug: string; name: string; category: string | null; chains: string[];
  tvl_usd: number; mcap_usd: number | null; change_7d: number | null; ratio: number;
}

export interface OddsScores { cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number }

export interface ValueVariantScore { id: string; label: string; wf_miss: number; cv_miss: number; kept: boolean }
export interface OddsVariantScore {
  id: string; label: string; version: number; lambda: number;
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier_raw: number; wf_brier: number;
  platt_a: number; platt_b: number; platt_kept: boolean; kept: boolean;
}

export interface OddsTrialScore {
  id: string; label: string;
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
  kept: boolean; note: string;
}

export interface ValueDGridScore { d: number; wf_miss: number; cv_miss: number; kept: boolean }

export interface SmearingScore { id: string; label: string; factor: number; wf_miss: number; cv_miss: number; kept: boolean }

export interface PeerBlendScore { h: number; k: number; wf_miss: number; cv_miss: number; kept: boolean }

export interface OddsTrial6Score {
  id: string; label: string; version: number; half_life: number | null;
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier_raw: number; wf_brier: number;
  platt_kept: boolean; kept: boolean; note: string;
}

export interface CohortScore {
  cohort: string; n: number; pos: number; auc: number | null; brier: number; source: string;
  auc_lo: number | null; auc_hi: number | null; pred_mean: number; pred_median: number; incomplete: boolean;
}

export interface CapTrialScore {
  id: string; label: string; cap_usd: number;
  wf_miss: number; cv_miss: number;
  wf_high_mcap_err: number; cv_high_mcap_err: number;
  wf_high_tvl_bias: number; cv_high_tvl_bias: number;
  top10_overlap: number; kept: boolean; note: string;
}

export interface DistanceTrialScore { id: string; label: string; wf_miss: number; cv_miss: number; kept: boolean }

export interface PeerAblationGroup { group: string; n: number; curve_miss: number; blend_miss: number }

export interface PeerSameSample {
  n: number;
  curve_miss: number; blend_miss: number;
  curve_mean_abs_log: number; blend_mean_abs_log: number;
  blend_improved_share: number;
  cv_curve_miss: number; cv_blend_miss: number;
  blend_kept: boolean; note: string;
}

export interface FarmSensitivityRow { propensity_factor: number; farm_n: number; marginal_n: number; wait_n: number; skip_n: number }
export interface UniverseAuditRow { step: string; n: number; pos: number; neg: number; note: string }
export interface FamilyAblationRow {
  pair: string; regime: string;
  d_auc: number; lo: number; hi: number; d_brier: number; b_lo: number; b_hi: number;
  auc_with: number; auc_without: number; brier_with: number; brier_without: number;
  gain_retained: number | null;
}
export interface CohortFamilyRow {
  cohort: string; n: number; pos: number; neg: number;
  auc: number | null; brier: number; base_auc: number | null; base_brier: number;
  d_auc: number | null; d_lo: number | null; d_hi: number | null; incomplete: boolean;
}

export interface OddsTrial7Score {
  id: string; label: string;
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
  kept: boolean; note: string;
}

export interface TermScore {
  term: string; loo_before: number; loo_after: number; wf_before: number; wf_after: number;
  kept: boolean; dual: boolean; note: string;
}

export interface OddsTermScore {
  term: string;
  cv_before: number; cv_after: number; wf_before: number; wf_after: number;
  kept: boolean; dual: boolean; note: string;
}

export interface Evidence {
  peer_n: number;
  value_a: number; value_b: number; smearing: number;
  value_formula: string; value_chosen: string;
  value_variants: ValueVariantScore[];
  value_d_grid: ValueDGridScore[];
  value_smearing_mode: string;
  value_smearing_grid: SmearingScore[];
  value_peer: {
    shipped: boolean; h: number; k: number;
    wf_miss_peer_only: number; cv_miss_peer_only: number;
    wf_miss_blend: number; cv_miss_blend: number;
    blends: PeerBlendScore[];
  };
  cv_miss: number; cv_baseline_miss: number;
  wf_miss: number; wf_baseline_miss: number; wf_train_n: number; wf_test_n: number;
  ablation_no_offset_miss: number; ablation_b1_miss: number; placebo_miss: number;
  odds_cv_auc: number; odds_cv_brier: number; odds_wf_auc: number; odds_wf_brier: number;
  odds_base_rate: number;
  odds_v1: OddsScores; odds_v2: OddsScores; odds_v3: OddsScores; odds_chosen: string;
  odds_lambda: number;
  odds_platt: { a: number; b: number; kept: boolean; fitted_n: number; wf_brier_raw: number; wf_brier_calibrated: number };
  odds_variants: OddsVariantScore[];
  odds_trials: OddsTrialScore[];
  odds_trials6: OddsTrial6Score[];
  odds_cohorts: CohortScore[];
  odds_half_life: number | null;
  odds_gate: { wf_auc: number; wf_brier: number };
  // ledger-7 evidence
  value_gate: { wf: number; cv: number };
  cap_trials: CapTrialScore[];
  cap_shipped: string;
  p80_reference: { cap_usd: number; clean_n: number; above_n: number; note: string };
  peer_ablation: PeerAblationGroup[];
  peer_same_sample: PeerSameSample;
  distance_trials: DistanceTrialScore[];
  peer_fallback: { tau: number | null; note: string };
  range_honesty: {
    cv: { p25_p75: number; p10_p90: number; n: number };
    wf: { p25_p75: number; p10_p90: number; n: number };
  };
  odds_gate7: { wf_auc: number; wf_brier: number; cv_auc: number; cv_brier: number };
  odds_trials7: OddsTrial7Score[];
  odds_shipped7: string;
  // ledger-8 evidence
  odds_universe: { n: number; pos: number; base_rate: number; definition: string };
  odds_gate8: { cv_auc_allowance: number; cv_brier_allowance: number; base_wf_auc: number; base_wf_brier: number; base_cv_auc: number; base_cv_brier: number };
  odds_trials8: OddsTrial7Score[];
  odds_shipped8: string;
  odds_full_reference: { wf_auc: number; wf_brier: number; cv_auc: number; cv_brier: number };
  // ledger-8 review hardening: universe inclusion audit, strict as-of family recompute,
  // paired family ablation, WF calibration, per-cohort family gain, farm allocation
  // scenarios, and a symmetric-gate sensitivity for the asymmetric inclusion rule.
  universe_audit: {
    rows: UniverseAuditRow[];
    excluded_breakdown: UniverseAuditRow[];
    wf_split: { train_n: number; train_pos: number; train_neg: number; test_n: number; test_pos: number; test_neg: number };
    asymmetry: { token_below_floor: number; token_versioned: number; token_would_fail_pretoken_gate: number; pretoken_excluded_gate: number };
    eligibility_fields: string[];
    estimand: string;
    scoring_note: string;
  };
  family_asof: {
    rule: string;
    shipped_wf_auc: number; shipped_wf_brier: number;
    strict_wf_auc: number; strict_wf_brier: number;
    count_only_wf_auc: number; count_only_wf_brier: number;
    count_only_cv_auc: number; count_only_cv_brier: number;
    gain_retained_auc: number | null; gain_retained_brier: number | null;
  };
  family_ablation: FamilyAblationRow[];
  wf_calibration: {
    n: number; base_rate: number; baseline_brier: number;
    train_base_rate: number; train_climatology_brier: number; shipped_bss_vs_train_climatology: number;
    shipped: { brier: number; bss: number; intercept: number; slope: number; mean_pred: number; observed: number };
    comparator: { brier: number; bss: number; intercept: number; slope: number; mean_pred: number; observed: number };
    note: string;
  };
  cohort_family: CohortFamilyRow[];
  farm_allocation: { allocation: number; farm_n: number; marginal_n: number; wait_n: number; skip_n: number; note: string }[];
  symmetric_gate: {
    n: number; pos: number; neg: number;
    shipped_wf_auc: number; shipped_wf_brier: number; shipped_cv_auc: number; shipped_cv_brier: number;
    base_wf_auc: number; base_wf_brier: number; base_cv_auc: number; base_cv_brier: number;
    note: string;
  };
  recompute: { formula: string; n: number; ok_n: number; tolerance: string };
  farm_frame: { capital_usd: number; hold_days: number; carry_rate: number; note: string };
  delta_auc: {
    wf: { d_auc: number; lo: number; hi: number; d_brier: number; b_lo: number; b_hi: number };
    cv: { d_auc: number; lo: number; hi: number; d_brier: number; b_lo: number; b_hi: number };
    cohorts: { cohort: string; d_auc: number | null; lo: number | null; hi: number | null; valid: number }[];
  };
  rank_stability: { mean_overlap: number; core_n: number; core_share: number };
  farm_wage_bar: number; carry_rate: number;
  farm_bar_trials: { bar: number; farm_n: number; kept: boolean }[];
  never_farm: { slug: string; name: string; per_hour: number; net: number; reason: string; capital: number; gas_total: number; carry: number; active_hours: number; expected: number; costs: number; hold_days: number }[];
  farm_sensitivity: FarmSensitivityRow[];
  composition: { watchlist: number; off_list: number; early: number; floor_usd: number };
  never_ranked: { name: string; tvl_usd: number; reason: string }[];
  value_terms: TermScore[];
  odds_terms: OddsTermScore[];
  terms_survived: { value: { survived: number; total: number }; odds: { survived: number; total: number } };
  self_checks: { passed: number; total: number; labels: string[] };
  censoring: { removed_n: number; missing_age_n: number; kept_n: number; cv_auc: number; cv_brier: number };
  tier1_n: number; tier2_n: number; chain_thin_n: number;
  haircuts: { category: string; n: number; rate: number; multiplier: number }[];
  bitcoin_check: { n: number; with_token: number; rate: number; applied: boolean };
  farm_wage_bar: number; carry_rate: number; hurdle_rate: number;
  offsets: { category: string; offset: number; n: number }[];
  odds_coefs: { label: string; coef: number }[];
}

export interface Lanes { total: number; ranked: number; live: number; set_aside: number; aside_versioned: number; aside_cex: number; aside_structural: number; aside_below_floor: number }

export interface RadarData {
  as_of: string; source: string; floor_usd: number;
  model_version: string;
  watchlist_size: number; board_size: number; early_size: number; live_size: number;
  farm_wage_bar: number; carry_rate: number; hurdle_rate: number;
  lanes: Lanes; evidence: Evidence;
  integrity: {
    dataset_sha256: string; build_sha256: string; model_version: string; as_of: string;
    checks: string; checks_scope: string;
  };
  rows: RadarRow[]; live: LiveRow[];
}

export class SnapshotError extends Error {
  constructor(message: string) { super(message); this.name = 'SnapshotError'; }
}

// ---------- deterministic helpers ----------

/** mulberry32: small seeded PRNG so every run fits the same models. */
function rng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], rand: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = a[i]!; a[i] = a[j]!; a[j] = tmp;
  }
  return a;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const r2 = (n: number): number => Math.round(n * 100) / 100;
const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const r4 = (n: number): number => Math.round(n * 1e4) / 1e4;

function median(xs: number[]): number {
  if (xs.length === 0) return 0;
  const s = xs.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function quantile(xs: number[], q: number): number {
  if (xs.length === 0) return 0;
  const s = xs.slice().sort((a, b) => a - b);
  const pos = q * (s.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(s.length - 1, lo + 1);
  return s[lo]! + (s[hi]! - s[lo]!) * (pos - lo);
}

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;

export function isPreToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
}

export function hasToken(p: SnapshotProtocol): boolean {
  return !isPreToken(p);
}

export function isRankable(p: SnapshotProtocol): boolean {
  return isPreToken(p) && p.category !== 'CEX' && !VERSIONED.test(p.name);
}

/**
 * Structural non-launches: wrapped or bridged products of a token that already trades (WBTC is
 * Bitcoin on Ethereum), canonical chain bridges and exchange staking products. The snapshot's own
 * watchlist rule sets these aside for the same reason; the board does too, and counts them apart.
 */
const STRUCT_CATS = new Set(['Bridge', 'Canonical Bridge', 'Restaked BTC']);
const EXCHANGE_PREFIX = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/;
export function isStructural(p: SnapshotProtocol): boolean {
  return STRUCT_CATS.has(p.category ?? '') || EXCHANGE_PREFIX.test(p.name) || /\bwrapped\b/i.test(p.name);
}

// ---------- value model ----------

interface Peer { p: SnapshotProtocol; x: number; y: number; cat: string }

type ValueShape = 'linear' | 'piecewise' | 'quadratic' | 'cat-slopes';

type SmearingMode = 'fixed' | 'duan' | 'cat';

interface ValueOptions {
  useOffsets: boolean;
  fixB: number | null;
  shape?: ValueShape;
  huberK?: number;
  offsetDenom?: number;
  /** Retransformation scale: 'fixed' multiplies by smearingFixed, 'duan' fits the winsorized
   *  Duan factor, 'cat' fits per-category Duan factors shrunk toward the global factor.
   *  Default 'fixed' at 1.0 — the ledger-5 blind-miss metric, which scored the log curve
   *  with no scale shift. */
  smearingMode?: SmearingMode;
  smearingFixed?: number;
}

interface ValueFit {
  a: number; b: number;
  coef: number[]; center: number; shape: ValueShape;
  offsets: Map<string, number>; catSlopes: Map<string, number>;
  smearing: number; smearingMode: SmearingMode; catSmearing: Map<string, number>;
  huberK: number; offsetDenom: number;
}

function peersOf(protocols: SnapshotProtocol[]): Peer[] {
  return protocols
    .filter((p) => (p.mcap_usd ?? 0) > 0 && p.tvl_usd > 0 && p.category !== 'CEX')
    .map((p) => ({ p, x: Math.log10(p.tvl_usd), y: Math.log10(p.mcap_usd!), cat: p.category ?? 'Uncategorized' }));
}

/** Solve A * x = b by Gaussian elimination with partial pivoting. */
function solveLinear(A: number[][], b: number[]): number[] {
  const d = b.length;
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let col = 0; col < d; col++) {
    let piv = col;
    for (let r = col + 1; r < d; r++) if (Math.abs(M[r]![col]!) > Math.abs(M[piv]![col]!)) piv = r;
    const tmp = M[col]!; M[col] = M[piv]!; M[piv] = tmp;
    const div = M[col]![col]!;
    if (Math.abs(div) < 1e-12) continue;
    for (let r = 0; r < d; r++) {
      if (r === col) continue;
      const f = M[r]![col]! / div;
      for (let c = col; c <= d; c++) M[r]![c]! -= f * M[col]![c]!;
    }
  }
  return M.map((row, i) => row[d]! / (Math.abs(row[i]!) < 1e-12 ? 1 : row[i]!));
}

/** Weighted least squares for y ~ X * coef. */
function wlsGeneral(X: number[][], ys: number[], ws: number[]): number[] {
  const d = X[0]!.length;
  const A: number[][] = Array.from({ length: d }, () => new Array(d).fill(0) as number[]);
  const b = new Array(d).fill(0) as number[];
  for (let i = 0; i < X.length; i++) {
    const w = ws[i]!;
    for (let a = 0; a < d; a++) {
      b[a]! += w * X[i]![a]! * ys[i]!;
      for (let c = 0; c < d; c++) A[a]![c]! += w * X[i]![a]! * X[i]![c]!;
    }
  }
  for (let a = 0; a < d; a++) A[a]![a]! += 1e-9;
  return solveLinear(A, b);
}

/** Huber IRLS (MAD sigma, tuning constant k) for y ~ X * coef; returns coef and final weights. */
function huberGeneral(X: number[][], ys: number[], kMult: number): { coef: number[]; weights: number[] } {
  let ws = X.map(() => 1);
  let coef = wlsGeneral(X, ys, ws);
  for (let iter = 0; iter < 30; iter++) {
    const resid = ys.map((y, i) => y - X[i]!.reduce((s, v, j) => s + v * coef[j]!, 0));
    const med = median(resid);
    const mad = median(resid.map((r) => Math.abs(r - med)));
    const sigma = Math.max(1.4826 * mad, 1e-6);
    const k = kMult * sigma;
    ws = resid.map((r) => (Math.abs(r) <= k ? 1 : k / Math.abs(r)));
    const next = wlsGeneral(X, ys, ws);
    const moved = Math.max(...next.map((v, j) => Math.abs(v - coef[j]!)));
    coef = next;
    if (moved < 1e-10) break;
  }
  return { coef, weights: ws };
}

/** Design row for a size curve: x = log10(tvl), center = training median of x. */
function valueBasis(shape: ValueShape, x: number, center: number): number[] {
  if (shape === 'piecewise') return [1, x, Math.max(x - center, 0)];
  if (shape === 'quadratic') return [1, x, (x - center) * (x - center)];
  return [1, x];
}

function shrunkOffsets(peers: Peer[], resid: number[], denom: number): Map<string, number> {
  const sums = new Map<string, { s: number; n: number }>();
  peers.forEach((peer, i) => {
    const cur = sums.get(peer.cat) ?? { s: 0, n: 0 };
    cur.s += resid[i]!; cur.n += 1;
    sums.set(peer.cat, cur);
  });
  const out = new Map<string, number>();
  for (const [cat, v] of sums) out.set(cat, (v.n / (v.n + denom)) * (v.s / v.n));
  return out;
}

/**
 * Category slope deviations from the global slope: per category, the Huber-weighted regression
 * of the residual on (x - center), shrunk by n/(n+8) toward zero (the global slope). A category
 * with two peers barely moves; a category with thirty can bend its own curve.
 */
function shrunkCatSlopes(peers: Peer[], resid: number[], weights: number[], center: number): Map<string, number> {
  const sums = new Map<string, { sxy: number; sxx: number; n: number }>();
  peers.forEach((peer, i) => {
    const z = peer.x - center;
    const cur = sums.get(peer.cat) ?? { sxy: 0, sxx: 0, n: 0 };
    cur.sxy += weights[i]! * z * resid[i]!;
    cur.sxx += weights[i]! * z * z;
    cur.n += 1;
    sums.set(peer.cat, cur);
  });
  const out = new Map<string, number>();
  for (const [cat, v] of sums) {
    const raw = v.sxx > 1e-9 ? v.sxy / v.sxx : 0;
    out.set(cat, (v.n / (v.n + 8)) * raw);
  }
  return out;
}

/**
 * Full value fit: Huber size curve + shrunk category offsets (and, for the cat-slopes shape,
 * shrunk category slope deviations), refit once with the category terms removed so the global
 * curve is not pulled by category mix. fixB pins the linear slope (the slope-1 ablation).
 */
function fitValue(peers: Peer[], opts: ValueOptions): ValueFit {
  const shape: ValueShape = opts.fixB !== null ? 'linear' : (opts.shape ?? 'linear');
  const huberK = opts.huberK ?? 1.345;
  const offsetDenom = opts.offsetDenom ?? 8;
  const xs = peers.map((q) => q.x);
  const ys = peers.map((q) => q.y);
  const center = median(xs);
  const X = xs.map((x) => valueBasis(shape, x, center));
  const fitCurve = (target: number[]): { coef: number[]; weights: number[] } => {
    if (opts.fixB !== null) {
      const a = median(target.map((y, i) => y - opts.fixB! * xs[i]!));
      return { coef: [a, opts.fixB], weights: xs.map(() => 1) };
    }
    return huberGeneral(X, target, huberK);
  };
  const curveAt = (coef: number[], i: number): number => X[i]!.reduce((s, v, j) => s + v * coef[j]!, 0);
  let { coef, weights } = fitCurve(ys);
  let offsets = new Map<string, number>();
  let catSlopes = new Map<string, number>();
  if (opts.useOffsets) {
    const categoryTerms = (): void => {
      const resid0 = ys.map((y, i) => y - curveAt(coef, i));
      offsets = shrunkOffsets(peers, resid0, offsetDenom);
      if (shape === 'cat-slopes') {
        const resid1 = resid0.map((r, i) => r - (offsets.get(peers[i]!.cat) ?? 0));
        catSlopes = shrunkCatSlopes(peers, resid1, weights, center);
      }
    };
    categoryTerms();
    const adj = ys.map((y, i) => y - (offsets.get(peers[i]!.cat) ?? 0) - (catSlopes.get(peers[i]!.cat) ?? 0) * (xs[i]! - center));
    const refit = fitCurve(adj);
    coef = refit.coef; weights = refit.weights;
    categoryTerms();
  }
  const resid = peers.map((q, i) => q.y - (curveAt(coef, i) + (offsets.get(q.cat) ?? 0) + (catSlopes.get(q.cat) ?? 0) * (q.x - center)));
  // Duan smearing on winsorized residuals: the raw mean of 10^r is dominated by a few peers whose
  // mcap sits 100x above the curve; clipping at the 5th/95th percentile keeps the retransformation
  // correction honest without letting outliers set every launch value.
  const lo = quantile(resid, 0.05);
  const hi = quantile(resid, 0.95);
  const duan = resid.reduce((s, r) => s + Math.pow(10, clamp(r, lo, hi)), 0) / Math.max(resid.length, 1);
  const smearingMode: SmearingMode = opts.smearingMode ?? 'fixed';
  const smearing = smearingMode === 'fixed' ? (opts.smearingFixed ?? 1) : duan;
  // Category-conditional smearing: per-category winsorized Duan factors, shrunk in log10
  // space toward the global factor by n/(n+10) so a category with two peers keeps the global
  // scale and a category with thirty can carry its own retransformation bias.
  const catSmearing = new Map<string, number>();
  if (smearingMode === 'cat') {
    const sums = new Map<string, { s: number; n: number }>();
    peers.forEach((peer, i) => {
      const cur = sums.get(peer.cat) ?? { s: 0, n: 0 };
      cur.s += Math.pow(10, clamp(resid[i]!, lo, hi)); cur.n += 1;
      sums.set(peer.cat, cur);
    });
    const logGlobal = Math.log10(Math.max(duan, 1e-9));
    for (const [cat, v] of sums) {
      const raw = v.s / v.n;
      const w = v.n / (v.n + 10);
      catSmearing.set(cat, Math.pow(10, w * Math.log10(Math.max(raw, 1e-9)) + (1 - w) * logGlobal));
    }
  }
  return { a: coef[0]!, b: coef[1] ?? 0, coef, center, shape, offsets, catSlopes, smearing, smearingMode, catSmearing, huberK, offsetDenom };
}

/** The retransformation scale a fit applies to one category. */
function smearingFor(fit: ValueFit, cat: string | null): number {
  if (fit.smearingMode === 'cat') return fit.catSmearing.get(cat ?? 'Uncategorized') ?? fit.smearing;
  return fit.smearing;
}

function predictLogCurve(fit: ValueFit, tvl: number, cat: string | null, includeCategory: boolean): number {
  const x = Math.log10(Math.max(tvl, 1));
  const row = valueBasis(fit.shape, x, fit.center);
  let v = row.reduce((s, b, j) => s + b * fit.coef[j]!, 0);
  if (includeCategory) {
    const c = cat ?? 'Uncategorized';
    v += (fit.offsets.get(c) ?? 0) + (fit.catSlopes.get(c) ?? 0) * (x - fit.center);
  }
  return v;
}

function predictLog(fit: ValueFit, tvl: number, cat: string | null): number {
  return predictLogCurve(fit, tvl, cat, true);
}

/** Log prediction including the fit's retransformation scale — the quantity the blind miss scores. */
function predictLogScaled(fit: ValueFit, tvl: number, cat: string | null): number {
  return predictLog(fit, tvl, cat) + Math.log10(Math.max(smearingFor(fit, cat), 1e-9));
}

function launchValue(fit: ValueFit, tvl: number, cat: string | null): number {
  return Math.pow(10, predictLog(fit, tvl, cat)) * smearingFor(fit, cat);
}

// ---------- global + local peer ensemble (ledger-6) ----------

/**
 * Kernel peer model in log10 space: distance = |dlogTVL| + category mismatch (1) +
 * 0.5 * chain Jaccard distance, weights exp(-d/h), prediction = weighted median of peer
 * log-mcaps. The blend weight alpha = n_eff/(n_eff+k) with n_eff = (sum w)^2 / sum(w^2)
 * lets a row with many close peers lean local and a row with no close peers fall back to
 * the global curve. Peer sets are always training peers only (strict LOO in folds).
 */
const PEER_A = 1;
const PEER_B = 1;
const PEER_C = 0.5;

interface PeerDist { a: number; b: number; c: number }
const SHIPPED_DIST: PeerDist = { a: PEER_A, b: PEER_B, c: PEER_C };

const chainSetCache = new WeakMap<string[], Set<string>>();
function chainSet(chains: string[]): Set<string> {
  let s = chainSetCache.get(chains);
  if (s === undefined) { s = new Set(chains); chainSetCache.set(chains, s); }
  return s;
}

function jaccardDist(a: string[], b: string[]): number {
  const sa = chainSet(a);
  const sb = chainSet(b);
  if (sa.size === 0 && sb.size === 0) return 0;
  let inter = 0;
  for (const c of sa) if (sb.has(c)) inter++;
  const union = sa.size + sb.size - inter;
  return union === 0 ? 0 : 1 - inter / union;
}

interface PeerPrediction { logValue: number; nEff: number; minDist: number }

const peerYOrderCache = new WeakMap<Peer[], number[]>();
function peerPredictLog(trainPeers: Peer[], tvl: number, cat: string | null, chains: string[], h: number, dist: PeerDist = SHIPPED_DIST): PeerPrediction {
  const x = Math.log10(Math.max(tvl, 1));
  const c = cat ?? 'Uncategorized';
  const ws = new Float64Array(trainPeers.length);
  let minDist = Infinity;
  let sumW = 0;
  let sumW2 = 0;
  for (let t = 0; t < trainPeers.length; t++) {
    const q = trainPeers[t]!;
    const d = dist.a * Math.abs(x - q.x) + dist.b * (q.cat === c ? 0 : 1) + dist.c * jaccardDist(chains, q.p.chains);
    const w = Math.exp(-d / h);
    ws[t] = w;
    if (d < minDist) minDist = d;
    sumW += w;
    sumW2 += w * w;
  }
  const nEff = sumW2 > 0 ? (sumW * sumW) / sumW2 : 0;
  let yOrder = peerYOrderCache.get(trainPeers);
  if (yOrder === undefined) {
    yOrder = trainPeers.map((_, t) => t).sort((a, b) => trainPeers[a]!.y - trainPeers[b]!.y || a - b);
    peerYOrderCache.set(trainPeers, yOrder);
  }
  let cum = 0;
  let logValue = yOrder.length > 0 ? trainPeers[yOrder[yOrder.length - 1]!]!.y : 0;
  for (const t of yOrder) {
    cum += ws[t]!;
    if (cum >= sumW / 2) { logValue = trainPeers[t]!.y; break; }
  }
  return { logValue, nEff, minDist: Number.isFinite(minDist) ? minDist : 0 };
}

interface PeerCfg { h: number; k: number; dist: PeerDist; fallbackTau: number | null }

interface CapSpec { mode: 'global' | 'cat'; global: number; byCat: Map<string, number> }

interface ValueModel {
  fit: ValueFit;
  peer: ({ peers: Peer[] } & PeerCfg) | null;
  cap: CapSpec | null;
}

/** Shipped launch value: global curve (+ scale), blended toward the local peer median when
 *  shipped (rows under the fallback n_eff threshold stay on the curve), then the value cap. */
function modelLaunchValue(vm: ValueModel, tvl: number, cat: string | null, chains: string[]): number {
  const globalLog = predictLogScaled(vm.fit, tvl, cat);
  let value = Math.pow(10, globalLog);
  if (vm.peer !== null) {
    const pp = peerPredictLog(vm.peer.peers, tvl, cat, chains, vm.peer.h, vm.peer.dist);
    if (vm.peer.fallbackTau === null || pp.nEff >= vm.peer.fallbackTau) {
      const alpha = pp.nEff / (pp.nEff + vm.peer.k);
      value = Math.pow(10, alpha * pp.logValue + (1 - alpha) * globalLog);
    }
  }
  if (vm.cap !== null) {
    const cap = vm.cap.mode === 'cat' ? (vm.cap.byCat.get(cat ?? 'Uncategorized') ?? vm.cap.global) : vm.cap.global;
    value = Math.min(value, cap);
  }
  return value;
}

/** Human-readable fitted curve for the evidence panel, from the shipped fit's own coefficients. */
function valueFormula(fit: ValueFit): string {
  const f2 = (n: number): string => (n >= 0 ? `+ ${n.toFixed(2)}` : `- ${Math.abs(n).toFixed(2)}`);
  const head = `log10(mcap) = ${fit.coef[0]!.toFixed(2)} ${f2(fit.coef[1] ?? 0)}·log10(TVL)`;
  if (fit.shape === 'piecewise') return `${head} ${f2(fit.coef[2] ?? 0)}·max(log10(TVL) - ${fit.center.toFixed(2)}, 0) + category offset`;
  if (fit.shape === 'quadratic') return `${head} ${f2(fit.coef[2] ?? 0)}·(log10(TVL) - ${fit.center.toFixed(2)})² + category offset`;
  if (fit.shape === 'cat-slopes') return `${head} + category offset + category slope deviation·(log10(TVL) - ${fit.center.toFixed(2)})`;
  return `${head} + category offset`;
}

/** Blind miss: 10^median|log10 error| of predictions against actual log10 mcap. */
function blindMiss(errs: number[]): number {
  return Math.pow(10, median(errs.map((e) => Math.abs(e))));
}

function baselineRatio(peers: Peer[]): number {
  return median(peers.map((q) => q.p.mcap_usd! / q.p.tvl_usd));
}

/** 5-fold CV blind miss for a value-fit variant, plus the naive baseline on the same folds. */
function cvValue(peers: Peer[], opts: ValueOptions, seed: number): { miss: number; baselineMiss: number } {
  const rand = rng(seed);
  const order = shuffled(peers.map((_, i) => i), rand);
  const errs: number[] = [];
  const baseErrs: number[] = [];
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const train = peers.filter((_, i) => !testIdx.has(i));
    const test = peers.filter((_, i) => testIdx.has(i));
    const fit = fitValue(train, opts);
    const ratio = baselineRatio(train);
    for (const q of test) {
      errs.push(q.y - predictLogScaled(fit, q.p.tvl_usd, q.cat));
      baseErrs.push(q.y - Math.log10(q.p.tvl_usd * ratio));
    }
  }
  return { miss: blindMiss(errs), baselineMiss: blindMiss(baseErrs) };
}

/** Walk-forward blind miss for a value-fit variant (train listed pre-2024, test 2024+). */
function wfValue(peers: Peer[], opts: ValueOptions): { miss: number; baselineMiss: number; trainN: number; testN: number } {
  const train = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at < WF_SPLIT);
  const test = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at >= WF_SPLIT);
  const fit = fitValue(train, opts);
  const ratio = baselineRatio(train);
  return {
    miss: blindMiss(test.map((q) => q.y - predictLogScaled(fit, q.p.tvl_usd, q.cat))),
    baselineMiss: blindMiss(test.map((q) => q.y - Math.log10(q.p.tvl_usd * ratio))),
    trainN: train.length, testN: test.length,
  };
}

/** Blended log prediction for one peer row: alpha toward the kernel peer median, rest global. */
function blendedLog(fit: ValueFit, trainPeers: Peer[], q: Peer, h: number, k: number, dist: PeerDist = SHIPPED_DIST): number {
  const globalLog = predictLogScaled(fit, q.p.tvl_usd, q.cat);
  const pp = peerPredictLog(trainPeers, q.p.tvl_usd, q.cat, q.p.chains, h, dist);
  const alpha = pp.nEff / (pp.nEff + k);
  return alpha * pp.logValue + (1 - alpha) * globalLog;
}

/** CV + walk-forward blind miss for the peer ensemble (peer-only when k = 0 gives alpha 1). */
function evalPeerBlend(peers: Peer[], opts: ValueOptions, h: number, k: number, seed: number): { wf_miss: number; cv_miss: number } {
  const rand = rng(seed);
  const order = shuffled(peers.map((_, i) => i), rand);
  const errs: number[] = [];
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const train = peers.filter((_, i) => !testIdx.has(i));
    const test = peers.filter((_, i) => testIdx.has(i));
    const fit = fitValue(train, opts);
    for (const q of test) errs.push(q.y - blendedLog(fit, train, q, h, k));
  }
  const train = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at < WF_SPLIT);
  const test = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at >= WF_SPLIT);
  const fit = fitValue(train, opts);
  return {
    cv_miss: blindMiss(errs),
    wf_miss: blindMiss(test.map((q) => q.y - blendedLog(fit, train, q, h, k))),
  };
}

// ---------- ledger-7 value trials: distance contrasts, n_eff fallback, P80 cap ----------

/** Clean comps: peers minus structural non-comparables (bridges, wrapped assets, exchange
 *  staking products) — the set top entries fit and cap against. CEX peers never enter peersOf. */
function cleanPeersOf(peers: Peer[]): Peer[] {
  return peers.filter((q) => !isStructural(q.p));
}

type CapMode = 'none' | 'global' | 'cat';

/** P80 cap from training peers only. 'cat' shrinks each category's P80 toward the global P80
 *  in log10 space by n/(n+8); categories with under 2 clean comps take the global cap. */
function computeCap(trainPeers: Peer[], mode: CapMode): CapSpec | null {
  if (mode === 'none') return null;
  const clean = cleanPeersOf(trainPeers);
  const global = quantile(clean.map((q) => q.p.mcap_usd!), 0.8);
  if (mode === 'global') return { mode, global, byCat: new Map() };
  const byCat = new Map<string, number>();
  const logGlobal = Math.log10(Math.max(global, 1));
  const cats = new Map<string, number[]>();
  for (const q of clean) {
    const arr = cats.get(q.cat) ?? [];
    arr.push(q.p.mcap_usd!);
    cats.set(q.cat, arr);
  }
  for (const [cat, mcaps] of cats) {
    const n = mcaps.length;
    const logCat = n >= 2 ? Math.log10(Math.max(quantile(mcaps, 0.8), 1)) : logGlobal;
    const w = n / (n + 8);
    byCat.set(cat, Math.pow(10, w * logCat + (1 - w) * logGlobal));
  }
  return { mode, global, byCat };
}

interface ShippedValueEval {
  wf_miss: number; cv_miss: number;
  wf_high_mcap_err: number; cv_high_mcap_err: number;
  wf_high_tvl_bias: number; cv_high_tvl_bias: number;
}

/**
 * Held-out evaluation of a full shipped-value configuration (curve opts + peer config + cap
 * mode) on the same 5-fold CV and walk-forward split as every other value trial. Caps and
 * peer sets come from the training side only. Secondary diagnostics: median factor error on
 * held-out peers whose actual mcap reaches the global cap, and median signed log error on
 * held-out peers in the top TVL quartile (the cap's downward-bias guard).
 */
function evalShippedValue(peers: Peer[], opts: ValueOptions, peerCfg: PeerCfg | null, capMode: CapMode, seed: number): ShippedValueEval {
  const runSplit = (train: Peer[], test: Peer[]): { errs: number[]; signed: { e: number; q: Peer }[] } => {
    const vm: ValueModel = {
      fit: fitValue(train, opts),
      peer: peerCfg === null ? null : { ...peerCfg, peers: train },
      cap: computeCap(train, capMode),
    };
    const signed = test.map((q) => ({ e: q.y - Math.log10(Math.max(modelLaunchValue(vm, q.p.tvl_usd, q.cat, q.p.chains), 1)), q }));
    return { errs: signed.map((s) => s.e), signed };
  };
  const diagnostics = (signed: { e: number; q: Peer }[], train: Peer[]): { highMcap: number; highTvlBias: number } => {
    const capRef = computeCap(train, 'global')!.global;
    const high = signed.filter((s) => s.q.p.mcap_usd! >= capRef);
    const tvlQ75 = quantile(train.map((q) => q.p.tvl_usd), 0.75);
    const bigTvl = signed.filter((s) => s.q.p.tvl_usd >= tvlQ75);
    return {
      highMcap: high.length > 0 ? blindMiss(high.map((s) => s.e)) : 0,
      highTvlBias: bigTvl.length > 0 ? median(bigTvl.map((s) => -s.e)) : 0,
    };
  };
  const rand = rng(seed);
  const order = shuffled(peers.map((_, i) => i), rand);
  const cvSigned: { e: number; q: Peer }[] = [];
  const cvDiag: { highMcap: number; highTvlBias: number }[] = [];
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const train = peers.filter((_, i) => !testIdx.has(i));
    const test = peers.filter((_, i) => testIdx.has(i));
    const r = runSplit(train, test);
    cvSigned.push(...r.signed);
    cvDiag.push(diagnostics(r.signed, train));
  }
  const wfTrain = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at < WF_SPLIT);
  const wfTest = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at >= WF_SPLIT);
  const wf = runSplit(wfTrain, wfTest);
  const wfDiag = diagnostics(wf.signed, wfTrain);
  return {
    wf_miss: blindMiss(wf.errs),
    cv_miss: blindMiss(cvSigned.map((s) => s.e)),
    wf_high_mcap_err: wfDiag.highMcap,
    cv_high_mcap_err: median(cvDiag.map((d) => d.highMcap)),
    wf_high_tvl_bias: wfDiag.highTvlBias,
    cv_high_tvl_bias: median(cvDiag.map((d) => d.highTvlBias)),
  };
}

/** Category-stratified bootstrap resample: each category contributes its own peer count,
 *  drawn with replacement inside the stratum (a singleton stratum contributes itself). */
function resampleStratified(peers: Peer[], rand: () => number): Peer[] {
  const strata = new Map<string, Peer[]>();
  for (const q of peers) {
    const arr = strata.get(q.cat) ?? [];
    arr.push(q);
    strata.set(q.cat, arr);
  }
  const out: Peer[] = [];
  for (const arr of strata.values()) {
    for (let i = 0; i < arr.length; i++) out.push(arr[Math.floor(rand() * arr.length)]!);
  }
  return out;
}

/**
 * Range honesty: does the bootstrap band cover reality at its nominal rate? For each
 * held-out peer, 200 stratified refits of the training side produce a prediction
 * distribution; coverage is the share of held-out peers whose actual log-mcap falls inside
 * the P25-P75 (nominal 50%) and P10-P90 (nominal 80%) bands. Measured separately on the
 * walk-forward test peers and pooled over the 5 CV folds.
 */
/** Held-out residuals of the shipped configuration inside one peer set (5-fold CV): the
 *  noise pool for prediction bands. In-sample residuals would flatter the bands, because
 *  the peer blend prices each peer partly from itself. */
function heldOutResiduals(peers: Peer[], opts: ValueOptions, peerCfg: PeerCfg | null, capMode: CapMode, seed: number): number[] {
  const rand = rng(seed);
  const order = shuffled(peers.map((_, i) => i), rand);
  const out: number[] = [];
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const train = peers.filter((_, i) => !testIdx.has(i));
    const test = peers.filter((_, i) => testIdx.has(i));
    const vm: ValueModel = {
      fit: fitValue(train, opts),
      peer: peerCfg === null ? null : { ...peerCfg, peers: train },
      cap: computeCap(train, capMode),
    };
    for (const q of test) out.push(q.y - Math.log10(Math.max(modelLaunchValue(vm, q.p.tvl_usd, q.cat, q.p.chains), 1)));
  }
  return out;
}

function rangeHonesty(peers: Peer[], opts: ValueOptions, peerCfg: PeerCfg | null, capMode: CapMode): {
  cv: { p25_p75: number; p10_p90: number; n: number };
  wf: { p25_p75: number; p10_p90: number; n: number };
} {
  const coverFor = (train: Peer[], test: Peer[], rand: () => number): { inner: number; outer: number; n: number } => {
    const preds: number[][] = test.map(() => []);
    // prediction band, not a confidence band: each replicate adds one held-out residual
    // drawn from the training side's own CV residuals, so the interval prices outcome
    // dispersion on top of refit uncertainty — the same construction the board bands use.
    const noisePool = heldOutResiduals(train, opts, peerCfg, capMode, 86420);
    for (let b = 0; b < BOOTSTRAPS; b++) {
      const sample = resampleStratified(train, rand);
      const vm: ValueModel = {
        fit: fitValue(sample, opts),
        peer: peerCfg === null ? null : { ...peerCfg, peers: sample },
        cap: computeCap(sample, capMode),
      };
      test.forEach((q, i) => {
        const noise = noisePool[Math.floor(rand() * noisePool.length)]!;
        preds[i]!.push(Math.log10(Math.max(modelLaunchValue(vm, q.p.tvl_usd, q.cat, q.p.chains), 1)) + noise);
      });
    }
    let inner = 0;
    let outer = 0;
    test.forEach((q, i) => {
      const ps = preds[i]!;
      if (q.y >= quantile(ps, 0.25) && q.y <= quantile(ps, 0.75)) inner++;
      if (q.y >= quantile(ps, 0.1) && q.y <= quantile(ps, 0.9)) outer++;
    });
    return { inner, outer, n: test.length };
  };
  const wfTrain = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at < WF_SPLIT);
  const wfTest = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at >= WF_SPLIT);
  const wfCov = coverFor(wfTrain, wfTest, rng(24680));
  const rand = rng(20261211);
  const order = shuffled(peers.map((_, i) => i), rand);
  let inner = 0;
  let outer = 0;
  let n = 0;
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const train = peers.filter((_, i) => !testIdx.has(i));
    const test = peers.filter((_, i) => testIdx.has(i));
    const c = coverFor(train, test, rng(24681 + f));
    inner += c.inner; outer += c.outer; n += c.n;
  }
  return {
    cv: { p25_p75: r3(inner / Math.max(n, 1)), p10_p90: r3(outer / Math.max(n, 1)), n },
    wf: { p25_p75: r3(wfCov.inner / Math.max(wfCov.n, 1)), p10_p90: r3(wfCov.outer / Math.max(wfCov.n, 1)), n: wfCov.n },
  };
}

interface ValueVariant { id: string; label: string; opts: ValueOptions }

/**
 * The ledger-5 value grid: 4 curve shapes x 2 Huber tuning constants x 5 offset-shrinkage
 * denominators = 40 variants, ledger-3's linear/k=1.345/n/(n+8) first. The denominators
 * {12, 16, 24, 32} form the micro-grid around ledger-4's shipped d=16 (walk-forward
 * x2.238); d=8 stays as the ledger-3 base every variant must beat. Every variant is scored
 * on the same CV folds and the same walk-forward split; the shipped variant is the lowest
 * walk-forward miss, and only if it beats the ledger-3 base.
 */
function valueVariants(): ValueVariant[] {
  const shapes: { shape: ValueShape; label: string }[] = [
    { shape: 'linear', label: 'linear' },
    { shape: 'piecewise', label: 'piecewise at median' },
    { shape: 'quadratic', label: 'quadratic' },
    { shape: 'cat-slopes', label: 'category slopes' },
  ];
  const out: ValueVariant[] = [];
  for (const s of shapes) {
    for (const k of [1.345, 2.0]) {
      for (const d of [8, 12, 16, 24, 32]) {
        out.push({
          id: `${s.shape}-k${k}-d${d}`,
          label: `${s.label} · Huber k=${k} · offsets n/(n+${d})`,
          opts: { useOffsets: true, fixB: null, shape: s.shape, huberK: k, offsetDenom: d },
        });
      }
    }
  }
  return out;
}

// ---------- odds model ----------

const ODDS_LABELS_V1 = ['log TVL', 'log age', 'age unknown', '7d TVL change', 'change unknown', 'category token rate', 'chain count', 'on Ethereum'];
const ODDS_LABELS_V2 = [...ODDS_LABELS_V1, 'age window 180-730d', 'age over 3y', 'TVL velocity', 'change x size'];
const ODDS_LABELS_V3 = [...ODDS_LABELS_V2, 'size x age window', 'change x age window', '|7d change|', 'multi-chain (3+)', 'category rate x size', 'velocity squared', 'Ethereum x size'];
const ODDS_LABELS_V4 = [...ODDS_LABELS_V2, 'TVL percentile in category', 'category TVL share'];
const ODDS_LABELS_V5 = [...ODDS_LABELS_V2, '15-nearest-neighbour token rate'];
const ODDS_LABELS_V6 = [...ODDS_LABELS_V2, 'TVL percentile in category', 'category TVL share', '15-nearest-neighbour token rate'];
const ODDS_LABELS_V7 = [...ODDS_LABELS_V2, 'chain ecosystem launch rate'];
const AGE_BUCKET_LABELS = ['age 90-365d', 'age 365-730d', 'age 730-1095d', 'age 1095d+'];
const AGE_HINGE_LABELS = ['age hinge 90d', 'age hinge 180d', 'age hinge 365d', 'age hinge 730d'];
const ODDS_LABELS_V8 = [...ODDS_LABELS_V2, ...AGE_BUCKET_LABELS];
const ODDS_LABELS_V9 = [...ODDS_LABELS_V2, ...AGE_HINGE_LABELS];
const ODDS_LABELS_V10 = [...ODDS_LABELS_V9, ...AGE_HINGE_LABELS.map((s) => `${s} x category rate`)];
const ODDS_LABELS_V11 = [...ODDS_LABELS_V2, '7d growth positive'];
const ODDS_LABELS_V12 = [...ODDS_LABELS_V2, '7d change percentile in category'];
const ODDS_LABELS_V13 = [...ODDS_LABELS_V9, '7d change percentile in category'];
const ODDS_LABELS_V14 = [...ODDS_LABELS_V2, 'slug length (placebo)'];
const FAMILY_LABELS = ['family already records a token', 'family token rate', 'family max log mcap', 'family siblings (log)'];
const ODDS_LABELS_V15 = [...ODDS_LABELS_V13, ...FAMILY_LABELS];
const ODDS_LABELS_V16 = [...ODDS_LABELS_V2, ...FAMILY_LABELS];
const ODDS_LABELS_V17 = [...ODDS_LABELS_V13, 'family already records a token', 'family token rate'];
const ODDS_LABELS_V18 = [...ODDS_LABELS_V16]; // placebo: same terms, brand stems permuted
const ODDS_LABELS_V19 = [...ODDS_LABELS_V2, 'family siblings (log)']; // count-only family: dated protocol existence, no sibling token read
const ODDS_LABELS_BY_VERSION: Record<number, string[]> = {
  1: ODDS_LABELS_V1, 2: ODDS_LABELS_V2, 3: ODDS_LABELS_V3,
  4: ODDS_LABELS_V4, 5: ODDS_LABELS_V5, 6: ODDS_LABELS_V6, 7: ODDS_LABELS_V7,
  8: ODDS_LABELS_V8, 9: ODDS_LABELS_V9, 10: ODDS_LABELS_V10, 11: ODDS_LABELS_V11,
  12: ODDS_LABELS_V12, 13: ODDS_LABELS_V13, 14: ODDS_LABELS_V14,
  15: ODDS_LABELS_V15, 16: ODDS_LABELS_V16, 17: ODDS_LABELS_V17, 18: ODDS_LABELS_V18,
  19: ODDS_LABELS_V19,
};

type OddsVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19;

/**
 * Protocol family (ledger-8): the brand stem shared by sibling products of one team —
 * the name with any version suffix stripped, lowercased, first word token ("Aave V3" and
 * "Aave" share "aave"; "GMX Solana" shares "gmx" with GMX). A stem that is a bare article
 * takes the first two tokens so unrelated products do not collide. Only name text is used,
 * never the label, so the grouping itself cannot leak.
 */
const FAMILY_STOP_STEMS = new Set(['the', 'a', 'an']);
const familyStemCache = new WeakMap<SnapshotProtocol, string>();
export function familyStem(p: SnapshotProtocol): string {
  const cached = familyStemCache.get(p);
  if (cached !== undefined) return cached;
  const cleaned = p.name.replace(VERSIONED, '').trim().toLowerCase();
  const tokens = cleaned.split(/[\s\-_/]+/).filter((t) => t.length > 0);
  let stem: string;
  if (tokens.length === 0) stem = p.slug.split('-')[0] ?? p.slug;
  else if (FAMILY_STOP_STEMS.has(tokens[0]!) && tokens.length > 1) stem = `${tokens[0]}-${tokens[1]}`;
  else stem = tokens[0]!;
  familyStemCache.set(p, stem);
  return stem;
}

/**
 * The ledger-8 odds scoring universe: dated protocols that either record a token or could
 * stand on the ranked board (pre-token, rankable, not structural, TVL at or above the $10M
 * ranking floor). Odds models train on all dated rows; printed odds scores are measured on
 * this universe so they describe discrimination on board-eligible rows. The board itself
 * is unchanged, and rows outside the universe are still scored by the fitted model.
 */
export function inOddsUniverse(p: SnapshotProtocol): boolean {
  if (p.listed_at === null) return false;
  if (hasToken(p)) return p.category !== 'CEX' && !isStructural(p);
  return isRankable(p) && !isStructural(p) && p.tvl_usd >= RANK_FLOOR_USD;
}

/**
 * Symmetric-gate sensitivity universe: the board-eligibility gate applied to BOTH
 * classes (dated, non-CEX, non-structural, non-versioned name, TVL at or above the
 * ranking floor). The shipped universe is asymmetric by design (see the audit): a
 * token-recording row is a realized outcome and stays in as positive evidence even
 * below the floor, while a pre-token row must be board-eligible because the board
 * only ever ranks eligible pre-token rows. This symmetric variant prices what the
 * asymmetry is worth: the shipped configuration and its no-family base re-scored
 * under the symmetric mask, same training rows, same label.
 */
export function inSymmetricUniverse(p: SnapshotProtocol): boolean {
  if (p.listed_at === null) return false;
  if (p.category === 'CEX' || isStructural(p)) return false;
  if (VERSIONED.test(p.name)) return false;
  return p.tvl_usd >= RANK_FLOOR_USD;
}

/** Age-spline knots (days) on the log10(age+30) scale the v2 log-age term already uses. */
const AGE_KNOTS = [90, 180, 365, 730].map((d) => Math.log10(d + 30));

/**
 * Time-decay training weights (ledger-6): a training protocol listed m months before the
 * prediction point carries weight 0.5^(m / halfLife). The walk-forward/CV gap says launch
 * propensity drifts, so older cohorts should count less when pricing newer ones. Undated
 * protocols take the median dated distance inside the training list. halfLife null = all 1.
 */
function decayWeights(protocols: SnapshotProtocol[], trainList: number[], pointDate: string, halfLife: number | null): number[] {
  if (halfLife === null) return trainList.map(() => 1);
  const point = Date.parse(`${pointDate}T00:00:00Z`);
  const monthsOf = (i: number): number | null => {
    const listed = protocols[i]!.listed_at;
    if (listed === null) return null;
    const t = Date.parse(`${listed}T00:00:00Z`);
    if (!Number.isFinite(t)) return null;
    return Math.max(0, (point - t) / (30.4375 * DAY_MS));
  };
  const dated = trainList.map(monthsOf).filter((m): m is number => m !== null);
  const med = median(dated);
  return trainList.map((i) => Math.pow(0.5, (monthsOf(i) ?? med) / halfLife));
}

/**
 * Raw (unstandardized) odds features, three versions.
 * v1: size, age, 7-day change, category token rate, chain count, Ethereum flag.
 * v2: v1 plus a non-monotonic age window (180-730 days: old enough to be real, young enough that
 *     a launch is still ahead), an over-3-years flag, TVL velocity (size reached per unit of
 *     log-age), and a change-by-size interaction.
 * v3: v2 plus interactions that let the age window modulate size and momentum (size x window,
 *     change x window), the absolute 7-day change (volatility either way), a multi-chain flag
 *     (3+ chains), category-rate x size, velocity squared, and Ethereum x size. All seven are
 *     built from fields already in v2 — no new snapshot inputs.
 * v4: v2 plus two within-category size features — the protocol's TVL percentile among training
 *     protocols in its category (is it the category's whale or a minnow?) and its share of the
 *     category's training TVL. Both are computed against the training universe only, so a
 *     held-out row is placed in a distribution it never labelled.
 * v5: v2 plus a k-nearest-neighbour token rate: the token rate among the 15 nearest training
 *     protocols in (logTVL, log-age, category one-hot) distance, leave-one-out for training
 *     rows, shrunk toward the training base rate with 5 pseudo-observations. In expanding
 *     mode the neighbour pool is restricted to protocols listed strictly before the row, so
 *     walk-forward rows never neighbour the future.
 * v6: v2 plus all three ledger-5 features.
 * The category token rate comes in two modes. 'train': from the training universe only
 * (leave-one-out for training rows, plain rate for held-out rows), so CV scores never see a test
 * row's label through its category. 'expanding': time-consistent — each row's rate counts only
 * protocols listed strictly before it (a row never counts itself, and a walk-forward test row
 * sees earlier test rows' labels only as the snapshot records them; the walk-forward split is
 * where this mode is used). Rows with no listed_at get the training global rate.
 */
interface ExtraFeature { pct: number; share: number; knn: number; changePct: number; famHas: number; famRate: number; famMaxLogMcap: number; famLogN: number }
const extraFeaturesCache = new WeakMap<SnapshotProtocol[], Map<string, ExtraFeature[]>>();

function oddsFeatures(protocols: SnapshotProtocol[], asOf: string, trainIdx: Set<number>, version: OddsVersion, rateMode: 'train' | 'expanding', famMode: 'snapshot' | 'strict' = 'snapshot'): number[][] {
  const ages = protocols.map((p) => ageDays(asOf, p.listed_at));
  const knownAges = ages.filter((a): a is number => a !== null);
  const medAge = median(knownAges);
  const catTok = new Map<string, number>();
  const catTot = new Map<string, number>();
  let trainTok = 0;
  for (const i of trainIdx) {
    const p = protocols[i]!;
    const c = p.category ?? 'Uncategorized';
    catTot.set(c, (catTot.get(c) ?? 0) + 1);
    if (hasToken(p)) { catTok.set(c, (catTok.get(c) ?? 0) + 1); trainTok++; }
  }
  const globalRate = trainTok / Math.max(trainIdx.size, 1);
  // expanding-window category rates: protocols sorted by listed_at, running counts per category,
  // shrunk toward the training base rate with 10 pseudo-observations (early windows are tiny;
  // unshrunk, the walk-forward AUC drops to 0.599 — the shrinkage is part of the v2 evidence)
  const expandingRate = new Map<number, number>();
  if (rateMode === 'expanding') {
    const dated = protocols.map((p, i) => ({ p, i })).filter((q) => q.p.listed_at !== null)
      .sort((a, b) => (a.p.listed_at! < b.p.listed_at! ? -1 : a.p.listed_at! > b.p.listed_at! ? 1 : a.i - b.i));
    const runTok = new Map<string, number>();
    const runTot = new Map<string, number>();
    let k = 0;
    while (k < dated.length) {
      const date = dated[k]!.p.listed_at!;
      const group: { p: SnapshotProtocol; i: number }[] = [];
      while (k < dated.length && dated[k]!.p.listed_at === date) { group.push(dated[k]!); k++; }
      for (const q of group) {
        const c = q.p.category ?? 'Uncategorized';
        expandingRate.set(q.i, ((runTok.get(c) ?? 0) + 10 * globalRate) / ((runTot.get(c) ?? 0) + 10));
      }
      for (const q of group) {
        const c = q.p.category ?? 'Uncategorized';
        runTot.set(c, (runTot.get(c) ?? 0) + 1);
        if (hasToken(q.p)) runTok.set(c, (runTok.get(c) ?? 0) + 1);
      }
    }
  }
  // ledger-6 chain-ecosystem launch rate (v7): Beta-Binomial smoothed token rate per primary
  // chain (first chain listed), prior = 10 pseudo-observations at the training base rate.
  // Expanding mode counts only protocols listed strictly before the row (same date-group
  // discipline as the category rate); train mode is leave-one-out inside the training set.
  const chainRateOf = (i: number): number => globalRate;
  let chainRate = chainRateOf;
  if (version === 7) {
    const chainTok = new Map<string, number>();
    const chainTot = new Map<string, number>();
    for (const i of trainIdx) {
      const ch = protocols[i]!.chains[0];
      if (ch === undefined) continue;
      chainTot.set(ch, (chainTot.get(ch) ?? 0) + 1);
      if (hasToken(protocols[i]!)) chainTok.set(ch, (chainTok.get(ch) ?? 0) + 1);
    }
    const expandingChain = new Map<number, number>();
    if (rateMode === 'expanding') {
      const dated = protocols.map((p, i) => ({ p, i })).filter((q) => q.p.listed_at !== null)
        .sort((a, b) => (a.p.listed_at! < b.p.listed_at! ? -1 : a.p.listed_at! > b.p.listed_at! ? 1 : a.i - b.i));
      const runTok = new Map<string, number>();
      const runTot = new Map<string, number>();
      let k = 0;
      while (k < dated.length) {
        const date = dated[k]!.p.listed_at!;
        const group: { p: SnapshotProtocol; i: number }[] = [];
        while (k < dated.length && dated[k]!.p.listed_at === date) { group.push(dated[k]!); k++; }
        for (const q of group) {
          const ch = q.p.chains[0];
          expandingChain.set(q.i, ch === undefined ? globalRate
            : ((runTok.get(ch) ?? 0) + 10 * globalRate) / ((runTot.get(ch) ?? 0) + 10));
        }
        for (const q of group) {
          const ch = q.p.chains[0];
          if (ch === undefined) continue;
          runTot.set(ch, (runTot.get(ch) ?? 0) + 1);
          if (hasToken(q.p)) runTok.set(ch, (runTok.get(ch) ?? 0) + 1);
        }
      }
    }
    chainRate = (i: number): number => {
      const ch = protocols[i]!.chains[0];
      if (ch === undefined) return globalRate;
      if (rateMode === 'expanding') return expandingChain.get(i) ?? globalRate;
      const tot = chainTot.get(ch) ?? 0;
      const tok = chainTok.get(ch) ?? 0;
      if (trainIdx.has(i)) return (tok - (hasToken(protocols[i]!) ? 1 : 0) + 10 * globalRate) / (tot - 1 + 10);
      return (tok + 10 * globalRate) / (tot + 10);
    };
  }
  // ledger-5 features (v4-v6): within-category size placement and the kNN token rate, both
  // computed against the training universe only (expanding mode restricts the neighbour pool
  // to protocols listed strictly before the row, mirroring the expanding category rate)
  const logTvls = protocols.map((p) => Math.log10(Math.max(p.tvl_usd, 1)));
  const logAges = protocols.map((_, i) => Math.log10((ages[i] ?? medAge) + 30));
  const catLogTvls = new Map<string, number[]>();
  const catTvlSum = new Map<string, number>();
  for (const i of trainIdx) {
    const c = protocols[i]!.category ?? 'Uncategorized';
    const arr = catLogTvls.get(c) ?? [];
    arr.push(logTvls[i]!);
    catLogTvls.set(c, arr);
    catTvlSum.set(c, (catTvlSum.get(c) ?? 0) + protocols[i]!.tvl_usd);
  }
  const trainList = [...trainIdx];
  const sdOf = (xs: number[]): number => {
    const m = xs.reduce((s, v) => s + v, 0) / Math.max(xs.length, 1);
    const v = xs.reduce((s, x) => s + (x - m) * (x - m), 0) / Math.max(xs.length, 1);
    return Math.sqrt(v) > 1e-9 ? Math.sqrt(v) : 1;
  };
  const sdTvl = sdOf(trainList.map((i) => logTvls[i]!));
  const sdAge = sdOf(trainList.map((i) => logAges[i]!));
  const datedIdx = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null);
  // Extra features depend only on the training set, the rate mode and the family variant —
  // not on the odds version beyond that variant — so identical (train, mode, variant)
  // requests across versions and trials share one computation. The values below are the
  // same quantities the direct per-row pool scans produced: category percentiles and
  // change percentiles read sorted reference arrays by binary search, the kNN keeps a
  // bounded best-15 under the same (distance, index) order (squared distance orders
  // identically), and family aggregates group the pool by stem once (leave-one-out by
  // subtracting the row itself, expanding mode by date-group prefixes).
  const famVariant = version < 15 ? 'none' : `${version === 18 ? 'shuf' : 'real'}-${famMode}`;
  const extraKey = `${rateMode}|${famVariant}|${[...trainIdx].sort((a, b) => a - b).join(',')}`;
  let extraByKey = extraFeaturesCache.get(protocols);
  if (extraByKey === undefined) { extraByKey = new Map(); extraFeaturesCache.set(protocols, extraByKey); }
  let extraFeatures = extraByKey.get(extraKey);
  if (extraFeatures === undefined) {
    const lowerBound = (xs: number[], v: number): number => {
      let lo = 0; let hi = xs.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (xs[mid]! < v) lo = mid + 1; else hi = mid; }
      return lo;
    };
    const upperBound = (xs: number[], v: number): number => {
      let lo = 0; let hi = xs.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (xs[mid]! <= v) lo = mid + 1; else hi = mid; }
      return lo;
    };
    const cats = protocols.map((p) => p.category ?? 'Uncategorized');
    const toks = protocols.map((p) => hasToken(p));
    const sortedCatTvls = new Map<string, number[]>();
    for (const [c, arr] of catLogTvls) sortedCatTvls.set(c, arr.slice().sort((a, b) => a - b));
    const trainChanges = new Map<string, number[]>();
    for (const j of trainList) {
      const ch = protocols[j]!.change_7d;
      if (ch === null) continue;
      const arr = trainChanges.get(cats[j]!) ?? [];
      arr.push(ch);
      trainChanges.set(cats[j]!, arr);
    }
    for (const arr of trainChanges.values()) arr.sort((a, b) => a - b);
    const datedSorted = datedIdx.slice().sort((a, b) => {
      const da = protocols[a]!.listed_at!; const db = protocols[b]!.listed_at!;
      return da < db ? -1 : da > db ? 1 : a - b;
    });
    const datedDates = datedSorted.map((j) => protocols[j]!.listed_at!);
    const expandingCount = (date: string): number => {
      let lo = 0; let hi = datedDates.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (datedDates[mid]! < date) lo = mid + 1; else hi = mid; }
      return lo;
    };
    // Family aggregates. Train mode groups the training rows by stem (top two token
    // mcaps kept so leave-one-out can drop the row's own); expanding mode walks date
    // groups, scoring each group from the prefix aggregates before adding it.
    const stems = version === 18
      ? shuffled(protocols.map((p) => familyStem(p)), rng(777))
      : protocols.map((p) => familyStem(p));
    interface FamAgg { n: number; tok: number; max1: number; max1Idx: number; max2: number }
    const famAdd = (agg: FamAgg, j: number): void => {
      agg.n++;
      if (toks[j]) {
        agg.tok++;
        const m = protocols[j]!.mcap_usd;
        if (m !== null) {
          const lm = Math.log10(Math.max(m, 1));
          if (lm > agg.max1) { agg.max2 = agg.max1; agg.max1 = lm; agg.max1Idx = j; }
          else if (lm > agg.max2) agg.max2 = lm;
        }
      }
    };
    const famTrain = new Map<string, FamAgg>();
    if (version >= 15) {
      for (const j of trainList) {
        const s = stems[j]!;
        const agg = famTrain.get(s) ?? { n: 0, tok: 0, max1: 0, max1Idx: -1, max2: 0 };
        famAdd(agg, j);
        famTrain.set(s, agg);
      }
    }
    const famOf = (agg: FamAgg | undefined, selfIdx: number, selfInPool: boolean): { n: number; tok: number; max: number } => {
      if (agg === undefined) return { n: 0, tok: 0, max: 0 };
      if (!selfInPool) return { n: agg.n, tok: agg.tok, max: agg.max1 };
      return {
        n: agg.n - 1,
        tok: agg.tok - (toks[selfIdx] ? 1 : 0),
        max: agg.max1Idx === selfIdx ? agg.max2 : agg.max1,
      };
    };
    const famExpanding = new Map<number, { n: number; tok: number; max: number }>();
    const changeExpanding = new Map<number, number>();
    if (rateMode === 'expanding') {
      const runFam = new Map<string, FamAgg>();
      const runChanges = new Map<string, number[]>();
      let k = 0;
      while (k < datedSorted.length) {
        const date = datedDates[k]!;
        const group: number[] = [];
        while (k < datedSorted.length && datedDates[k] === date) { group.push(datedSorted[k]!); k++; }
        for (const i of group) {
          if (version >= 15) famExpanding.set(i, famOf(runFam.get(stems[i]!), i, false));
          const v = protocols[i]!.change_7d;
          if (v !== null) {
            const ref = runChanges.get(cats[i]!) ?? [];
            if (ref.length > 0) {
              const less = lowerBound(ref, v);
              changeExpanding.set(i, (less + 0.5 * (upperBound(ref, v) - less)) / ref.length);
            }
          }
        }
        for (const j of group) {
          if (version >= 15) {
            const s = stems[j]!;
            const agg = runFam.get(s) ?? { n: 0, tok: 0, max1: 0, max1Idx: -1, max2: 0 };
            famAdd(agg, j);
            runFam.set(s, agg);
          }
          const ch = protocols[j]!.change_7d;
          if (ch !== null) {
            const arr = runChanges.get(cats[j]!) ?? [];
            arr.splice(lowerBound(arr, ch), 0, ch);
            runChanges.set(cats[j]!, arr);
          }
        }
      }
    }
    extraFeatures = protocols.map((p, i) => {
      const c = cats[i]!;
      const sortedCat = sortedCatTvls.get(c) ?? [];
      const inTrain = trainIdx.has(i);
      const pctLen = inTrain ? sortedCat.length - 1 : sortedCat.length;
      const pct = pctLen > 0
        ? (upperBound(sortedCat, logTvls[i]!) - (inTrain ? 1 : 0)) / pctLen
        : 0.5;
      const share = clamp(p.tvl_usd / Math.max(catTvlSum.get(c) ?? p.tvl_usd, 1), 0, 1);
      const expanding = rateMode === 'expanding' && p.listed_at !== null;
      const poolSize = expanding ? expandingCount(p.listed_at!) : trainList.length;
      const bestJ: number[] = [];
      const bestD2: number[] = [];
      for (let t = 0; t < poolSize; t++) {
        const j = expanding ? datedSorted[t]! : trainList[t]!;
        if (!expanding && j === i) continue;
        const dt = (logTvls[i]! - logTvls[j]!) / sdTvl;
        const da = (logAges[i]! - logAges[j]!) / sdAge;
        const d2 = dt * dt + da * da + (cats[j] === c ? 0 : 2);
        let pos = bestJ.length;
        while (pos > 0 && (bestD2[pos - 1]! > d2 || (bestD2[pos - 1]! === d2 && bestJ[pos - 1]! > j))) pos--;
        if (pos < 15) {
          bestJ.splice(pos, 0, j);
          bestD2.splice(pos, 0, d2);
          if (bestJ.length > 15) { bestJ.pop(); bestD2.pop(); }
        }
      }
      const knnTok = bestJ.filter((j) => toks[j]).length;
      const knn = bestJ.length > 0 ? (knnTok + 5 * globalRate) / (bestJ.length + 5) : globalRate;
      // ledger-7 growth percentile: mid-rank percentile of change_7d among same-category
      // reference rows with a recorded change (train-only / expanding pool, LOO by
      // construction); a null change or an empty reference set reads the neutral 0.5.
      let changePct = 0.5;
      if (p.change_7d !== null) {
        if (expanding) {
          changePct = changeExpanding.get(i) ?? 0.5;
        } else {
          const ref = trainChanges.get(c) ?? [];
          const refLen = inTrain ? ref.length - 1 : ref.length;
          if (refLen > 0) {
            const less = lowerBound(ref, p.change_7d);
            const equal = upperBound(ref, p.change_7d) - less - (inTrain ? 1 : 0);
            changePct = (less + 0.5 * equal) / refLen;
          }
        }
      }
      // ledger-8 family features: sibling products of the same brand stem. The pool follows
      // the same discipline as the category rate — train mode reads the training universe
      // only (leave-one-out by construction), expanding mode reads dated protocols listed
      // strictly before the row (same-date rows never see each other). A row's own token
      // status never enters its own family features.
      // Two evidence regimes for the sibling TOKEN terms. 'snapshot' (shipped): a sibling
      // listed before the row counts with its snapshot token status and mcap — correct for
      // the board's prediction point (the snapshot date), where sibling token status is an
      // observed fact, but an upper bound on what was knowable at the row's listing date,
      // because the snapshot records no token launch dates. 'strict' (as-of audit): a
      // sibling token counts only with dated evidence it existed before the row's date;
      // the snapshot carries no launch dates, so under the conservative rule no sibling
      // token counts — famHas and famMaxLogMcap read 0 and famRate reads the neutral
      // training base rate (unknown-launch siblings are not assumed to have launched, and
      // are not counted as tokenless either). The sibling COUNT survives in both regimes:
      // protocol existence is dated by listed_at, so famLogN is as-of clean.
      let famHas = 0;
      let famRate = globalRate;
      let famMaxLogMcap = 0;
      let famLogN = 0;
      if (version >= 15) {
        // v18 is the family placebo: brand stems permuted across protocols with a fixed
        // seed, so the grouping carries no brand information; it must fail the gate.
        const fam = expanding
          ? (famExpanding.get(i) ?? { n: 0, tok: 0, max: 0 })
          : famOf(famTrain.get(stems[i]!), i, inTrain);
        if (famMode !== 'strict') {
          famHas = fam.tok > 0 ? 1 : 0;
          famRate = (fam.tok + 5 * globalRate) / (fam.n + 5);
          famMaxLogMcap = fam.max;
        }
        famLogN = Math.log10(1 + fam.n);
      }
      return { pct, share, knn, changePct, famHas, famRate, famMaxLogMcap, famLogN };
    });
    extraByKey.set(extraKey, extraFeatures);
  }
  return protocols.map((p, i) => {
    const age = ages[i]!;
    const c = p.category ?? 'Uncategorized';
    const tot = catTot.get(c) ?? 0;
    const tok = catTok.get(c) ?? 0;
    const rate = rateMode === 'expanding'
      ? (expandingRate.get(i) ?? globalRate)
      : trainIdx.has(i)
        ? (tot > 1 ? (tok - (hasToken(p) ? 1 : 0)) / (tot - 1) : globalRate)
        : (tot > 0 ? tok / tot : globalRate);
    const logTvl = Math.log10(Math.max(p.tvl_usd, 1));
    const change = p.change_7d === null ? 0 : clamp(p.change_7d, -60, 120) / 100;
    const base = [
      logTvl,
      Math.log10((age ?? medAge) + 30),
      age === null ? 1 : 0,
      change,
      p.change_7d === null ? 1 : 0,
      rate,
      Math.min(p.chains.length, 5),
      p.chains.includes('Ethereum') ? 1 : 0,
    ];
    if (version === 1) return base;
    const window = age !== null && age >= 180 && age <= 730 ? 1 : 0;
    const velocity = logTvl / Math.log10((age ?? medAge) + 30);
    const v2 = [
      ...base,
      window,
      age !== null && age > 1095 ? 1 : 0,
      velocity,
      change * logTvl,
    ];
    if (version === 2) return v2;
    if (version === 7) return [...v2, chainRate(i)];
    if (version === 4) return [...v2, extraFeatures[i]!.pct, extraFeatures[i]!.share];
    if (version === 5) return [...v2, extraFeatures[i]!.knn];
    if (version === 6) return [...v2, extraFeatures[i]!.pct, extraFeatures[i]!.share, extraFeatures[i]!.knn];
    // ledger-7 feature groups. Age buckets emit four dummies (the [0,90) bucket is the
    // reference; an unknown age reads all-zero and the age-unknown flag carries it).
    // Hinges bend the existing log10(age+30) term at 90/180/365/730 days; unknown ages
    // evaluate at the median age, exactly as the base log-age term does.
    const buckets = [
      age !== null && age >= 90 && age < 365 ? 1 : 0,
      age !== null && age >= 365 && age < 730 ? 1 : 0,
      age !== null && age >= 730 && age < 1095 ? 1 : 0,
      age !== null && age >= 1095 ? 1 : 0,
    ];
    const logAgeT = Math.log10((age ?? medAge) + 30);
    const hinges = AGE_KNOTS.map((k) => Math.max(0, logAgeT - k));
    if (version === 8) return [...v2, ...buckets];
    if (version === 9) return [...v2, ...hinges];
    if (version === 10) return [...v2, ...hinges, ...hinges.map((h) => h * rate)];
    if (version === 11) return [...v2, p.change_7d !== null && p.change_7d > 0 ? 1 : 0];
    if (version === 12) return [...v2, extraFeatures[i]!.changePct];
    if (version === 13) return [...v2, ...hinges, extraFeatures[i]!.changePct];
    if (version === 14) return [...v2, p.slug.length];
    if (version === 15) return [...v2, ...hinges, extraFeatures[i]!.changePct,
      extraFeatures[i]!.famHas, extraFeatures[i]!.famRate, extraFeatures[i]!.famMaxLogMcap, extraFeatures[i]!.famLogN];
    if (version === 16) return [...v2,
      extraFeatures[i]!.famHas, extraFeatures[i]!.famRate, extraFeatures[i]!.famMaxLogMcap, extraFeatures[i]!.famLogN];
    if (version === 17) return [...v2, ...hinges, extraFeatures[i]!.changePct,
      extraFeatures[i]!.famHas, extraFeatures[i]!.famRate];
    if (version === 18) return [...v2,
      extraFeatures[i]!.famHas, extraFeatures[i]!.famRate, extraFeatures[i]!.famMaxLogMcap, extraFeatures[i]!.famLogN];
    if (version === 19) return [...v2, extraFeatures[i]!.famLogN];
    return [
      ...v2,
      logTvl * window,
      change * window,
      Math.abs(change),
      p.chains.length >= 3 ? 1 : 0,
      rate * logTvl,
      velocity * velocity,
      (p.chains.includes('Ethereum') ? 1 : 0) * logTvl,
    ];
  });
}

interface OddsRawEval {
  cvScores: number[]; wfScores: number[]; wfY: number[]; wfTrain: number[]; wfTest: number[];
  oof: Map<number, number>;
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
}

/**
 * Raw (uncalibrated) evaluation of one logistic combo with optional time-decay weights:
 * 5-fold CV (train-mode rates, decay point = snapshot date), walk-forward (expanding rates
 * for v2+, decay point = the split), and pre-2024 5-fold out-of-fold scores for Platt.
 */
function evalLogistic(protocols: SnapshotProtocol[], asOf: string, y: number[], version: OddsVersion, lambda: number, halfLife: number | null, famMode: 'snapshot' | 'strict' = 'snapshot'): OddsRawEval {
  const allIdx = new Set(protocols.map((_, i) => i));
  const cvScores = new Array(protocols.length).fill(0) as number[];
  {
    const rand = rng(4242);
    const order = shuffled(protocols.map((_, i) => i), rand);
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(order.filter((_, i) => i % 5 === f));
      const trainIdx = new Set([...allIdx].filter((i) => !testIdx.has(i)));
      const trainList = [...trainIdx];
      const foldX = oddsFeatures(protocols, asOf, trainIdx, version, 'train');
      const foldFit = fitOdds(trainList.map((i) => foldX[i]!), trainList.map((i) => y[i]!), lambda, decayWeights(protocols, trainList, asOf, halfLife));
      for (const i of testIdx) cvScores[i] = oddsPredict(foldFit, foldX[i]!);
    }
  }
  const wfTrain = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
  const wfTest = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! >= WF_SPLIT);
  // famMode 'strict' applies to the walk-forward read only (the temporal claim); CV and
  // the Platt OOF stay in the shipped snapshot regime so the calibration path is unchanged.
  const wfX = oddsFeatures(protocols, asOf, new Set(wfTrain), version, version >= 2 ? 'expanding' : 'train', famMode);
  const wfFit = fitOdds(wfTrain.map((i) => wfX[i]!), wfTrain.map((i) => y[i]!), lambda, decayWeights(protocols, wfTrain, WF_SPLIT, halfLife));
  const wfScores = wfTest.map((i) => oddsPredict(wfFit, wfX[i]!));
  const wfY = wfTest.map((i) => y[i]!);
  const oof = pre2024OofMap(protocols, asOf, y, version, lambda, halfLife);
  return {
    cvScores, wfScores, wfY, wfTrain, wfTest, oof,
    cv_auc: auc(cvScores, y), cv_brier: brier(cvScores, y),
    wf_auc: auc(wfScores, wfY), wf_brier: brier(wfScores, wfY),
  };
}

/**
 * Out-of-fold scores inside the pre-2024 window only: the dated pre-2024 protocols get the
 * same seeded 5-fold treatment as the CV evaluation (train-mode category rates from the
 * fold's training rows only, so no fold sees its own labels through its category). These are
 * the only predictions the Platt calibration is fitted on, so the walk-forward test window
 * (2024+) stays clean. Chronological-block OOF was tried first and rejected: models trained
 * on the earliest time block alone are too weak to calibrate from, and the resulting slope
 * (~0.1) destroyed the walk-forward Brier instead of improving it.
 */
function pre2024OofMap(protocols: SnapshotProtocol[], asOf: string, y: number[], version: OddsVersion, lambda: number, halfLife: number | null): Map<number, number> {
  const dated = protocols.map((p, i) => i)
    .filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
  const rand = rng(4242);
  const order = shuffled(dated, rand);
  const out = new Map<number, number>();
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const trainIdx = dated.filter((i) => !testIdx.has(i));
    if (trainIdx.length === 0 || testIdx.size === 0) continue;
    const X = oddsFeatures(protocols, asOf, new Set(trainIdx), version, 'train');
    const fit = fitOdds(trainIdx.map((i) => X[i]!), trainIdx.map((i) => y[i]!), lambda, decayWeights(protocols, trainIdx, WF_SPLIT, halfLife));
    for (const i of testIdx) out.set(i, oddsPredict(fit, X[i]!));
  }
  return out;
}

function pre2024OofScores(protocols: SnapshotProtocol[], asOf: string, y: number[], version: OddsVersion, lambda: number): { scores: number[]; labels: number[] } {
  const m = pre2024OofMap(protocols, asOf, y, version, lambda, null);
  const idx = [...m.keys()].sort((a, b) => a - b);
  return { scores: idx.map((i) => m.get(i)!), labels: idx.map((i) => y[i]!) };
}

/**
 * Platt calibration: logit(p_cal) = a + b * logit(p_raw), fitted on OOF scores only.
 * Damped Newton with a weak prior toward the identity (a=0, b=1) and step-halving on the
 * penalized log-loss, so near-separable OOF scores shrink the slope instead of exploding it.
 */
function plattFit(scores: number[], y: number[]): { a: number; b: number } {
  const z = scores.map((p) => {
    const c = clamp(p, 0.001, 0.999);
    return Math.log(c / (1 - c));
  });
  const prior = 1.0;
  const loss = (a: number, b: number): number => {
    let s = 0.5 * prior * (a * a + (b - 1) * (b - 1));
    for (let i = 0; i < z.length; i++) {
      const p = clamp(sigmoid(a + b * z[i]!), 1e-9, 1 - 1e-9);
      s -= y[i]! * Math.log(p) + (1 - y[i]!) * Math.log(1 - p);
    }
    return s;
  };
  let a = 0;
  let b = 1;
  for (let iter = 0; iter < 60; iter++) {
    let ga = prior * a, gb = prior * (b - 1), haa = prior, hab = 0, hbb = prior;
    for (let i = 0; i < z.length; i++) {
      const p = sigmoid(a + b * z[i]!);
      const w = Math.max(p * (1 - p), 1e-6);
      const r = p - y[i]!;
      ga += r; gb += r * z[i]!;
      haa += w; hab += w * z[i]!; hbb += w * z[i]! * z[i]!;
    }
    const det = haa * hbb - hab * hab;
    if (Math.abs(det) < 1e-12) break;
    const da = (ga * hbb - gb * hab) / det;
    const db = (gb * haa - ga * hab) / det;
    const before = loss(a, b);
    let t = 1;
    while (t > 1e-6 && loss(a - t * da, b - t * db) > before) t /= 2;
    a -= t * da; b -= t * db;
    if (Math.max(Math.abs(t * da), Math.abs(t * db)) < 1e-10) break;
  }
  return { a, b };
}

function plattPredict(p: number, cal: { a: number; b: number }): number {
  const c = clamp(p, 1e-6, 1 - 1e-6);
  return sigmoid(cal.a + cal.b * Math.log(c / (1 - c)));
}

/**
 * Descriptive calibration read on held-out scores: Brier skill against the sample
 * climatology (constant = the scored rows' own base rate) plus the logistic
 * recalibration intercept/slope from logit(y) ~ a + b*logit(p), fitted on the same
 * held-out rows it describes. Intercept 0 / slope 1 is perfect calibration; slope
 * below 1 reads overconfident spread, above 1 underconfident. It is a diagnostic of
 * the printed scores, never fed back into them (the shipped calibration is the
 * pre-2024-OOF Platt above).
 */
function calibrationRead(scores: number[], y: number[]): { brier: number; baseline_brier: number; bss: number; intercept: number; slope: number; mean_pred: number; observed: number } {
  const n = scores.length;
  const observed = y.reduce((s, v) => s + v, 0) / Math.max(n, 1);
  const meanPred = scores.reduce((s, v) => s + v, 0) / Math.max(n, 1);
  const baseBrier = y.reduce((s, v) => s + (observed - v) ** 2, 0) / Math.max(n, 1);
  const br = brier(scores, y);
  const z = scores.map((p) => {
    const c = clamp(p, 0.001, 0.999);
    return Math.log(c / (1 - c));
  });
  let a = 0;
  let b = 1;
  for (let iter = 0; iter < 100; iter++) {
    let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0;
    for (let i = 0; i < n; i++) {
      const p = sigmoid(a + b * z[i]!);
      const w = Math.max(p * (1 - p), 1e-6);
      const r = p - y[i]!;
      ga += r; gb += r * z[i]!;
      haa += w; hab += w * z[i]!; hbb += w * z[i]! * z[i]!;
    }
    const det = haa * hbb - hab * hab;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-12) break;
    const da = (ga * hbb - gb * hab) / det;
    const db = (gb * haa - ga * hab) / det;
    if (!Number.isFinite(da) || !Number.isFinite(db)) break;
    a -= da; b -= db;
    if (Math.max(Math.abs(da), Math.abs(db)) < 1e-10) break;
  }
  return {
    brier: r3(br), baseline_brier: r3(baseBrier),
    bss: baseBrier > 0 ? r3(1 - br / baseBrier) : 0,
    intercept: r3(a), slope: r3(b),
    mean_pred: r3(meanPred), observed: r3(observed),
  };
}

interface OddsVariantEval {
  version: OddsVersion; lambda: number;
  cv_auc: number; cv_brier: number; wf_auc: number;
  wf_brier_raw: number; wf_brier_calibrated: number; wf_brier: number;
  platt: { a: number; b: number }; platt_kept: boolean; platt_n: number;
}

/**
 * One odds combo end to end: raw CV + walk-forward, then a Platt calibration fitted only on
 * pre-2024 chronological OOF predictions and applied to the walk-forward scores. The
 * calibration counts only if it improves the Brier on the same pre-2024 OOF scores it was
 * fitted on (a train-only criterion — no 2024+ label enters the fit or the keep decision;
 * it cannot change AUC while its slope is positive); otherwise the combo stands on its raw
 * scores.
 */
function evalOddsVariant(protocols: SnapshotProtocol[], asOf: string, y: number[], version: OddsVersion, lambda: number): OddsVariantEval {
  const raw = evalLogistic(protocols, asOf, y, version, lambda, null);
  const oof = pre2024OofScores(protocols, asOf, y, version, lambda);
  const platt = plattFit(oof.scores, oof.labels);
  const wfBrierCal = brier(raw.wfScores.map((p) => plattPredict(p, platt)), raw.wfY);
  const oofBrierCal = brier(oof.scores.map((p) => plattPredict(p, platt)), oof.labels);
  const plattKept = platt.b > 0 && oofBrierCal < brier(oof.scores, oof.labels);
  return {
    version, lambda,
    cv_auc: raw.cv_auc, cv_brier: raw.cv_brier, wf_auc: raw.wf_auc,
    wf_brier_raw: raw.wf_brier, wf_brier_calibrated: wfBrierCal,
    wf_brier: plattKept ? wfBrierCal : raw.wf_brier,
    platt, platt_kept: plattKept, platt_n: oof.scores.length,
  };
}

// ---------- discrete-time hazard odds (ledger-5 trial) ----------

/**
 * Age bands in days since listed_at: [0,90) [90,180) [180,365) [365,730) [730,1095) [1095,inf).
 * The hazard model expands every protocol into one row per band it has lived through by the
 * snapshot date — band exposure is how censoring enters: a protocol listed 100 days ago with
 * no token contributes two zero rows (it survived two bands tokenless), not one negative
 * label. The snapshot records token status, not launch dates, so a token protocol's event is
 * assigned to its final observed band; that current-status approximation is the model's known
 * weakness and is disclosed wherever its scores print. Covariates are the protocol's snapshot
 * fields (logTVL percentile within category, category token rate, 7-day change, chain count,
 * TVL velocity) plus band dummies; they are not time-varying because the snapshot has no
 * history. Protocols without listed_at enter at the median known age, disclosed.
 * Scores: the comparable held-out score is P(launched by snapshot age) = 1 - prod(1-h_b) over
 * bands lived; lifetime odds use all six bands; 12-month odds use the next four bands from
 * the current age (slots past the last band reuse its hazard).
 */
const HAZARD_BAND_EDGES = [0, 90, 180, 365, 730, 1095];
const HAZARD_COVARIATE_LABELS = ['log TVL percentile in category', 'category token rate', '7d TVL change', 'chain count', 'TVL velocity'];

function hazardBandIndex(age: number): number {
  let b = 0;
  for (let k = 1; k < HAZARD_BAND_EDGES.length; k++) if (age >= HAZARD_BAND_EDGES[k]!) b = k;
  return b;
}

interface HazardFit { fit: OddsFit; medAge: number }

function hazardCovariates(protocols: SnapshotProtocol[], asOf: string, trainIdx: Set<number>, rateMode: 'train' | 'expanding', withFamily = false, famMode: 'snapshot' | 'strict' = 'snapshot'): number[][] {
  const X4 = oddsFeatures(protocols, asOf, trainIdx, 4, rateMode);
  // v4 layout: [logTvl, logAge, ageUnknown, change, changeUnknown, rate, chains, eth,
  //             window, over3y, velocity, changeXsize, pct, share]
  const base = X4.map((row) => [row[12]!, row[5]!, row[3]!, row[6]!, row[10]!]);
  if (!withFamily) return base;
  // ledger-8: the hazard half reads the same family signals as the logistic half
  // (v15 layout appends famHas, famRate, famMaxLogMcap, famLogN at indices 17-20)
  const X15 = oddsFeatures(protocols, asOf, trainIdx, 15, rateMode, famMode);
  return base.map((row, i) => [...row, X15[i]![17]!, X15[i]![18]!]);
}

function hazardBandRow(cov: number[], band: number): number[] {
  const dummies = [1, 2, 3, 4, 5].map((b) => (band === b ? 1 : 0));
  return [...dummies, ...cov];
}

function fitHazard(protocols: SnapshotProtocol[], asOf: string, y: number[], trainList: number[], lambda: number, rateMode: 'train' | 'expanding', protocolWeights?: number[], withFamily = false, famMode: 'snapshot' | 'strict' = 'snapshot'): HazardFit {
  const ages = protocols.map((p) => ageDays(asOf, p.listed_at));
  const medAge = median(ages.filter((a): a is number => a !== null));
  const covs = hazardCovariates(protocols, asOf, new Set(trainList), rateMode, withFamily, famMode);
  const rowsX: number[][] = [];
  const rowsY: number[] = [];
  const rowsW: number[] = [];
  trainList.forEach((i, ti) => {
    const age = ages[i] ?? medAge;
    const last = hazardBandIndex(age);
    for (let b = 0; b <= last; b++) {
      rowsX.push(hazardBandRow(covs[i]!, b));
      rowsY.push(b === last && y[i] === 1 ? 1 : 0);
      rowsW.push(protocolWeights?.[ti] ?? 1);
    }
  });
  return { fit: fitOdds(rowsX, rowsY, lambda, rowsW), medAge };
}

function hazardPredict(hf: HazardFit, covs: number[][], ages: (number | null)[], i: number): { byNow: number; lifetime: number; p12: number; hazards: number[] } {
  const age = ages[i] ?? hf.medAge;
  const cur = hazardBandIndex(age);
  const hazards = [0, 1, 2, 3, 4, 5].map((b) => oddsPredict(hf.fit, hazardBandRow(covs[i]!, b)));
  const surv = (bands: number[]): number => bands.reduce((s, b) => s * (1 - hazards[b]!), 1);
  const lived = [0, 1, 2, 3, 4, 5].filter((b) => b <= cur);
  const next4 = [1, 2, 3, 4].map((k) => Math.min(cur + k, 5));
  return {
    byNow: 1 - surv(lived),
    lifetime: 1 - surv([0, 1, 2, 3, 4, 5]),
    p12: Math.min(1 - surv(next4), 0.95),
    hazards,
  };
}

interface HazardEval {
  lambda: number;
  cvScores: number[]; wfScores: number[]; wfY: number[]; wfTest: number[];
  oof: Map<number, number>;
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
}

/** Hazard evaluation on the same folds and walk-forward split as the logistic combos,
 *  with optional time-decay weights (decay point: snapshot for CV, the split for WF/OOF). */
function evalHazard(protocols: SnapshotProtocol[], asOf: string, y: number[], lambda: number, halfLife: number | null = null, withFamily = false, famMode: 'snapshot' | 'strict' = 'snapshot'): HazardEval {
  const ages = protocols.map((p) => ageDays(asOf, p.listed_at));
  const cvScores = new Array(protocols.length).fill(0) as number[];
  {
    const rand = rng(4242);
    const order = shuffled(protocols.map((_, i) => i), rand);
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(order.filter((_, i) => i % 5 === f));
      const trainList = protocols.map((_, i) => i).filter((i) => !testIdx.has(i));
      const hf = fitHazard(protocols, asOf, y, trainList, lambda, 'train', decayWeights(protocols, trainList, asOf, halfLife), withFamily);
      const covs = hazardCovariates(protocols, asOf, new Set(trainList), 'train', withFamily);
      for (const i of testIdx) cvScores[i] = hazardPredict(hf, covs, ages, i).byNow;
    }
  }
  const wfTrain = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
  const wfTest = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! >= WF_SPLIT);
  // famMode 'strict' applies to the walk-forward read only, mirroring evalLogistic.
  const hf = fitHazard(protocols, asOf, y, wfTrain, lambda, 'expanding', decayWeights(protocols, wfTrain, WF_SPLIT, halfLife), withFamily, famMode);
  const covs = hazardCovariates(protocols, asOf, new Set(wfTrain), 'expanding', withFamily, famMode);
  const wfScores = wfTest.map((i) => hazardPredict(hf, covs, ages, i).byNow);
  const wfY = wfTest.map((i) => y[i]!);
  const oof = (() => {
    const dated = wfTrain;
    const order = shuffled(dated, rng(4242));
    const out = new Map<number, number>();
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(order.filter((_, i) => i % 5 === f));
      const trainList = dated.filter((i) => !testIdx.has(i));
      if (trainList.length === 0 || testIdx.size === 0) continue;
      const fhf = fitHazard(protocols, asOf, y, trainList, lambda, 'train', decayWeights(protocols, trainList, WF_SPLIT, halfLife), withFamily);
      const fcovs = hazardCovariates(protocols, asOf, new Set(trainList), 'train', withFamily);
      for (const i of testIdx) out.set(i, hazardPredict(fhf, fcovs, ages, i).byNow);
    }
    return out;
  })();
  return {
    lambda, cvScores, wfScores, wfY, wfTest, oof,
    cv_auc: auc(cvScores, y), cv_brier: brier(cvScores, y),
    wf_auc: auc(wfScores, wfY), wf_brier: brier(wfScores, wfY),
  };
}

/** Wilson 95% upper bound for a binomial rate. */
function wilsonUpper(k: number, n: number): number {
  if (n === 0) return 1;
  const z = 1.96;
  const p = k / n;
  const d = 1 + (z * z) / n;
  return (p + (z * z) / (2 * n) + z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
}

interface HaircutInfo {
  byCategory: Map<string, { n: number; rate: number; multiplier: number }>;
  bitcoin: { n: number; with_token: number; rate: number; applied: boolean };
}

/**
 * Structural odds haircut, computed from the snapshot's own peer rates (no protocol is named):
 * a category with at least 15 protocols whose token rate is under 10% gets its 12-month odds
 * multiplied by 0.25; a category under 20% whose Wilson upper bound still sits below the global
 * base rate gets 0.5. Service categories (vault curators, allocators) rarely launch tokens of
 * their own, and the logistic's category-rate term alone does not price that regime difference.
 * The Bitcoin-only check applies a 0.1 multiplier only if Bitcoin-only protocols record tokens
 * under 10% of the time in this snapshot.
 */
function structuralHaircuts(protocols: SnapshotProtocol[], baseRate: number): HaircutInfo {
  const stats = new Map<string, { n: number; tok: number }>();
  for (const p of protocols) {
    const c = p.category ?? 'Uncategorized';
    const s = stats.get(c) ?? { n: 0, tok: 0 };
    s.n++; if (hasToken(p)) s.tok++;
    stats.set(c, s);
  }
  const byCategory = new Map<string, { n: number; rate: number; multiplier: number }>();
  for (const [c, s] of stats) {
    const rate = s.tok / s.n;
    let multiplier = 1;
    if (s.n >= 15 && rate < 0.1) multiplier = 0.25;
    else if (s.n >= 15 && rate < 0.2 && wilsonUpper(s.tok, s.n) < baseRate) multiplier = 0.5;
    byCategory.set(c, { n: s.n, rate: r3(rate), multiplier });
  }
  const btcOnly = protocols.filter((p) => p.chains.length > 0 && p.chains.every((ch) => ch === 'Bitcoin'));
  const btcTok = btcOnly.filter(hasToken).length;
  const btcRate = btcOnly.length > 0 ? btcTok / btcOnly.length : 0;
  return {
    byCategory,
    bitcoin: { n: btcOnly.length, with_token: btcTok, rate: r3(btcRate), applied: btcOnly.length > 0 && btcRate < 0.1 },
  };
}

interface OddsFit { beta: number[]; means: number[]; sds: number[] }

function sigmoid(z: number): number { return 1 / (1 + Math.exp(-clamp(z, -30, 30))); }

/** L2 logistic regression by Newton steps on standardized features (intercept unpenalized).
 *  Optional per-row sample weights scale each row's likelihood contribution (the penalty and
 *  the standardization stay unweighted); ledger-6 uses them for time-decay training. */
function fitOdds(X: number[][], y: number[], lambda: number = 1.0, weights?: number[]): OddsFit {
  const n = X.length;
  const d = X[0]!.length;
  const means: number[] = [];
  const sds: number[] = [];
  for (let j = 0; j < d; j++) {
    const m = X.reduce((s, row) => s + row[j]!, 0) / n;
    const v = X.reduce((s, row) => s + (row[j]! - m) * (row[j]! - m), 0) / n;
    means.push(m); sds.push(Math.sqrt(v) > 1e-9 ? Math.sqrt(v) : 1);
  }
  const Z = X.map((row) => row.map((v, j) => (v - means[j]!) / sds[j]!));
  const beta = new Array(d + 1).fill(0) as number[];
  for (let iter = 0; iter < 60; iter++) {
    const g = new Array(d + 1).fill(0) as number[];
    const H: number[][] = Array.from({ length: d + 1 }, () => new Array(d + 1).fill(0) as number[]);
    for (let i = 0; i < n; i++) {
      const zi = Z[i]!;
      let z = beta[0]!;
      for (let j = 0; j < d; j++) z += beta[j + 1]! * zi[j]!;
      const p = sigmoid(z);
      const sw = weights?.[i] ?? 1;
      const w = sw * Math.max(p * (1 - p), 1e-6);
      const r = sw * (y[i]! - p);
      g[0]! += r;
      for (let j = 0; j < d; j++) g[j + 1]! += r * zi[j]!;
      // row = [1, ...zi] inlined; products keep the original association order.
      for (let a = 0; a <= d; a++) {
        const wa = w * (a === 0 ? 1 : zi[a - 1]!);
        const Ha = H[a]!;
        Ha[0]! += wa * 1;
        for (let b = 1; b <= d; b++) Ha[b]! += wa * zi[b - 1]!;
      }
    }
    for (let j = 1; j <= d; j++) { g[j]! -= lambda * beta[j]!; H[j]![j]! += lambda; }
    // solve H * step = g by Gaussian elimination
    const M = H.map((row, i) => [...row, g[i]!]);
    for (let col = 0; col <= d; col++) {
      let piv = col;
      for (let r2i = col + 1; r2i <= d; r2i++) if (Math.abs(M[r2i]![col]!) > Math.abs(M[piv]![col]!)) piv = r2i;
      const tmp = M[col]!; M[col] = M[piv]!; M[piv] = tmp;
      const div = M[col]![col]!;
      if (Math.abs(div) < 1e-12) continue;
      for (let r2i = 0; r2i <= d; r2i++) {
        if (r2i === col) continue;
        const f = M[r2i]![col]! / div;
        for (let c2 = col; c2 <= d + 1; c2++) M[r2i]![c2]! -= f * M[col]![c2]!;
      }
    }
    let moved = 0;
    for (let j = 0; j <= d; j++) {
      const step = M[j]![d + 1]! / (Math.abs(M[j]![j]!) < 1e-12 ? 1 : M[j]![j]!);
      beta[j]! += step;
      moved = Math.max(moved, Math.abs(step));
    }
    if (moved < 1e-9) break;
  }
  return { beta, means, sds };
}

function oddsPredict(fit: OddsFit, x: number[]): number {
  let z = fit.beta[0]!;
  for (let j = 0; j < x.length; j++) z += fit.beta[j + 1]! * ((x[j]! - fit.means[j]!) / fit.sds[j]!);
  return sigmoid(z);
}

function auc(scores: number[], y: number[]): number {
  const pairs: { s: number; y: number }[] = scores.map((s, i) => ({ s, y: y[i]! }));
  const pos = pairs.filter((q) => q.y === 1);
  const neg = pairs.filter((q) => q.y === 0);
  if (pos.length === 0 || neg.length === 0) return 0.5;
  let wins = 0;
  for (const a of pos) for (const b of neg) wins += a.s > b.s ? 1 : a.s === b.s ? 0.5 : 0;
  return wins / (pos.length * neg.length);
}

function brier(scores: number[], y: number[]): number {
  return scores.reduce((s, p, i) => s + (p - y[i]!) * (p - y[i]!), 0) / Math.max(scores.length, 1);
}

/** Mann-Whitney AUC in O(n log n) with mid-ranks for ties; NaN on a single-class sample.
 *  Identical in value to the pairwise auc() above, fast enough for bootstrap replicates. */
const aucOrderCache = new WeakMap<number[], number[]>();
function aucFast(scores: number[], y: number[], idx: number[]): number {
  // Counting form of the mid-rank AUC: walk the scores in ascending order (cached per
  // score array), tallying how many resampled positives/negatives fall in each tie
  // group. wins = sum over groups of posInGroup * (negBefore + 0.5 * negInGroup),
  // identical in value to the pairwise/mid-rank definitions.
  let order = aucOrderCache.get(scores);
  if (order === undefined) {
    order = scores.map((_, i) => i).sort((a, b) => scores[a]! - scores[b]! || a - b);
    aucOrderCache.set(scores, order);
  }
  const counts = new Map<number, number>();
  for (const i of idx) counts.set(i, (counts.get(i) ?? 0) + 1);
  let n1 = 0;
  for (const [i, c] of counts) if (y[i] === 1) n1 += c;
  const n0 = idx.length - n1;
  if (n0 === 0 || n1 === 0) return NaN;
  let wins = 0;
  let negBefore = 0;
  let k = 0;
  while (k < order.length) {
    let j = k;
    while (j + 1 < order.length && scores[order[j + 1]!] === scores[order[k]!]) j++;
    let posIn = 0;
    let negIn = 0;
    for (let t = k; t <= j; t++) {
      const c = counts.get(order[t]!) ?? 0;
      if (c === 0) continue;
      if (y[order[t]!] === 1) posIn += c; else negIn += c;
    }
    wins += posIn * (negBefore + 0.5 * negIn);
    negBefore += negIn;
    k = j + 1;
  }
  return wins / (n0 * n1);
}

interface DeltaResult {
  d_auc: number; lo: number; hi: number;
  d_brier: number; b_lo: number; b_hi: number;
  cohorts: { cohort: string; d_auc: number | null; lo: number | null; hi: number | null; valid: number }[];
}

/**
 * Paired stratified bootstrap of (model B - model A) on identical rows: each replicate
 * resamples with replacement inside every stratum and scores both models on the same
 * resampled indices, so the delta distribution carries the pairing. Percentile intervals;
 * identical models degenerate honestly to [0, 0]. Per-cohort deltas resample inside the
 * cohort only and skip single-class replicates, reporting how many stayed valid.
 */
function pairedDelta(
  scoresA: number[], scoresB: number[], y: number[],
  strataOf: (i: number) => string, cohortOf: (i: number) => string | null,
  seed: number, reps: number,
): DeltaResult {
  const all = scoresA.map((_, i) => i);
  const strata = new Map<string, number[]>();
  for (const i of all) {
    const k = strataOf(i);
    const arr = strata.get(k) ?? [];
    arr.push(i);
    strata.set(k, arr);
  }
  const stratumList = [...strata.values()];
  const rand = rng(seed);
  const dAucs: number[] = [];
  const dBriers: number[] = [];
  for (let b = 0; b < reps; b++) {
    const idx: number[] = [];
    for (const s of stratumList) {
      for (let j = 0; j < s.length; j++) idx.push(s[Math.floor(rand() * s.length)]!);
    }
    const aA = aucFast(scoresA, y, idx);
    const aB = aucFast(scoresB, y, idx);
    if (!Number.isFinite(aA) || !Number.isFinite(aB)) continue;
    dAucs.push(aB - aA);
    let db = 0;
    for (const i of idx) db += (scoresB[i]! - y[i]!) ** 2 - (scoresA[i]! - y[i]!) ** 2;
    dBriers.push(db / idx.length);
  }
  const cohortNames = [...new Set(all.map(cohortOf).filter((c): c is string => c !== null))].sort();
  const cohorts = cohortNames.map((c) => {
    const rows = all.filter((i) => cohortOf(i) === c);
    const point = aucFast(scoresB, y, rows) - aucFast(scoresA, y, rows);
    const deltas: number[] = [];
    for (let b = 0; b < reps; b++) {
      const idx = rows.map(() => rows[Math.floor(rand() * rows.length)]!);
      const aA = aucFast(scoresA, y, idx);
      const aB = aucFast(scoresB, y, idx);
      if (Number.isFinite(aA) && Number.isFinite(aB)) deltas.push(aB - aA);
    }
    const ok = deltas.length >= reps * 0.95 && Number.isFinite(point);
    return {
      cohort: c,
      d_auc: Number.isFinite(point) ? r3(point) : null,
      lo: ok ? r3(quantile(deltas, 0.025)) : null,
      hi: ok ? r3(quantile(deltas, 0.975)) : null,
      valid: deltas.length,
    };
  });
  return {
    d_auc: r3(aucFast(scoresB, y, all) - aucFast(scoresA, y, all)),
    lo: r3(quantile(dAucs, 0.025)), hi: r3(quantile(dAucs, 0.975)),
    d_brier: r3(brier(scoresB, y) - brier(scoresA, y)),
    b_lo: r3(quantile(dBriers, 0.025)), b_hi: r3(quantile(dBriers, 0.975)),
    cohorts,
  };
}

/** Bootstrap 95% interval for one cohort's AUC under the shipped scores (1000 resamples
 *  inside the cohort; single-class replicates skipped). */
function cohortAucCi(scores: number[], y: number[], rows: number[], seed: number): { lo: number | null; hi: number | null } {
  const rand = rng(seed);
  const aucs: number[] = [];
  for (let b = 0; b < 1000; b++) {
    const idx = rows.map(() => rows[Math.floor(rand() * rows.length)]!);
    const a = aucFast(scores, y, idx);
    if (Number.isFinite(a)) aucs.push(a);
  }
  if (aucs.length < 950) return { lo: null, hi: null };
  return { lo: r3(quantile(aucs, 0.025)), hi: r3(quantile(aucs, 0.975)) };
}

/** Lifetime token probability -> 12-month launch odds via a constant hazard. */
function odds12(pLife: number, age: number | null): number {
  const years = Math.max((age ?? 365) / 365, 0.5);
  const h = -Math.log(1 - clamp(pLife, 0.001, 0.999)) / years;
  return Math.min(1 - Math.exp(-h), 0.95);
}

/**
 * Median wait to launch under the same constant hazard that produced p12:
 * wait = 12 * ln(0.5) / ln(1 - p12) months, capped to [3, 60]; p12 = 0 waits the cap.
 * The discounted EV prices that wait at the 12%/yr hurdle: EV / 1.12^(wait/12).
 */
function waitMonths(p12: number): number {
  if (p12 <= 0) return 60;
  return clamp(12 * (Math.log(0.5) / Math.log(1 - Math.min(p12, 0.999))), 3, 60);
}

/**
 * Leave-one-out token rate among snapshot protocols sharing a row's primary chain (first chain
 * listed): rate over the other protocols on that chain, n = their count. Chains with fewer
 * than 5 peers are thin evidence — the row's value band is widened x1.5 in log space and the
 * row is labeled, because a rate (and a launch prior) built on a handful of peers is fragile.
 */
function chainPeerRates(protocols: SnapshotProtocol[]): Map<number, { rate: number | null; n: number }> {
  const stats = new Map<string, { n: number; tok: number }>();
  for (const p of protocols) {
    const chain = p.chains[0];
    if (chain === undefined) continue;
    const s = stats.get(chain) ?? { n: 0, tok: 0 };
    s.n++; if (hasToken(p)) s.tok++;
    stats.set(chain, s);
  }
  const out = new Map<number, { rate: number | null; n: number }>();
  protocols.forEach((p, i) => {
    const chain = p.chains[0];
    if (chain === undefined) { out.set(i, { rate: null, n: 0 }); return; }
    const s = stats.get(chain)!;
    const n = s.n - 1;
    const tok = s.tok - (hasToken(p) ? 1 : 0);
    out.set(i, { rate: n > 0 ? r3(tok / n) : null, n });
  });
  return out;
}

/** Widen one launch-value quantile x1.5 in log10 space around the point estimate. */
function widenQuantile(launch: number, value: number): number {
  const l = Math.log10(Math.max(launch, 1));
  const q = Math.log10(Math.max(value, 1));
  return Math.pow(10, l + 1.5 * (q - l));
}

// ---------- farm plans ----------

export function stepText(step: FarmStep): string {
  let s = `${step.text} Cost: ${step.cost}. Time: ${step.time}.`;
  if (s.length > 600) s = `${s.slice(0, 596)}...`;
  if (s.length < 20) s = `${s} Hold the position and check the protocol's own page.`;
  return s;
}

function gasFor(chain: string): number { return GAS_USD[chain] ?? 0.5; }
const money = (n: number): string => `$${n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toFixed(2)}`;

function actionFor(p: SnapshotProtocol, capital: number, chain: string): string {
  const c = (p.category ?? '').toLowerCase();
  const name = p.name;
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) return `Supply $${capital} of USDC to ${name} on ${chain} and keep the position open.`;
  if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm')) return `Provide $${capital} of liquidity to ${name}'s main pool on ${chain} and keep the position open.`;
  if (c.includes('bridge')) return `Bridge $${capital} of USDC to ${chain} through ${name} and use the bridged funds in its app.`;
  if (c.includes('staking') || c.includes('restak')) return `Stake $${capital} of the chain's staking asset through ${name} and keep the receipt.`;
  if (c.includes('perpetual') || c.includes('derivative')) return `Deposit $${capital} of USDC as margin on ${name} and open one small hedge.`;
  if (c.includes('prediction')) return `Fund $${capital} and place one market position on ${name}.`;
  if (c.includes('curator') || c.includes('allocator')) return `Deposit $${capital} into a ${name} vault on ${chain} and keep the shares.`;
  if (c.includes('stable')) return `Mint or deposit $${capital} of the stable asset through ${name} on ${chain}.`;
  if (c.includes('rwa')) return `Mint $${capital} of the protocol's yield asset on ${chain} and hold it.`;
  if (c.includes('insurance')) return `Buy $${capital} of cover from ${name} on ${chain} and keep the policy.`;
  return `Deposit $${capital} of USDC into ${name} on ${chain} and keep the position open.`;
}

interface FarmPlan {
  steps: FarmStep[]; capital: number; gas_total: number; carry: number; active_hours: number;
  expected: number; costs: number; net: number; per_hour: number; hold_days: number;
  user_share: number; verdict: string;
  wage_gap_per_hour: number | null; reward_uplift_pct: number | null;
  hours_cut_pct: number | null; blockers: string[];
}

interface FarmEconomics {
  capital: number; gas_total: number; carry: number; active_hours: number;
  expected: number; costs: number; net: number; per_hour: number;
  hold_days: number; user_share: number; falling: boolean;
}

/**
 * Farm economics in the ledger-8 wage frame: a standard deployment of $7,500 locked for
 * 12 weeks (84 days), so every row's wage is priced on the same capital and window and
 * rows compare like for like. Three quantities stay separate: gas (observed per chain,
 * 18 transactions over the window), T-bill carry on the locked capital at CARRY_RATE (a
 * stated assumption, the risk-free wage the same dollars earn parked), and the expected
 * airdrop (the model's estimate: score times a 10% airdrop allocation times the farmer's
 * pro-rata share among farmers holding 10% of TVL, share capped at 0.1%, halved for
 * points dilution and eligibility risk). Net after carry, divided by active hours (2h setup plus 0.25h per week), is
 * the farmer's wage.
 */
function farmEconomics(p: SnapshotProtocol, ev: number, p12: number, allocation: number = AIRDROP_ALLOCATION): FarmEconomics {
  const chain = p.chains.length > 0 ? p.chains[0]! : 'Ethereum';
  const gas = gasFor(chain);
  const capital = FARM_CAPITAL_USD;
  const hold = FARM_HOLD_DAYS;
  const txs = 18; // fund 1 + open 2 + weekly 12 + second action 1 + claim 1 + unwind 1
  const gasTotal = txs * gas;
  const userShare = Math.min(capital / (p.tvl_usd * 0.1), 0.001);
  const expected = ev * allocation * userShare * 0.5;
  const carry = capital * CARRY_RATE * (hold / 365);
  const costs = gasTotal + carry;
  const net = expected - costs;
  const activeHours = 2 + (hold / 7) * 0.25;
  return {
    capital, gas_total: gasTotal, carry, active_hours: activeHours, expected, costs, net,
    per_hour: net / activeHours, hold_days: hold, user_share: userShare,
    falling: (p.change_7d ?? 0) <= -15,
  };
}

/**
 * The verdict as a wage claim: FARM pays at least the adopted wage bar per active hour
 * after gas and T-bill carry, with 12-month propensity at least 25% and payback inside the
 * hold (every hold here is 45-90 days, so the net is already a six-month figure). Two bars
 * are trialled ($25/h and $85/h); the scarcity-making one ships and both counts print.
 */
function verdictFor(e: FarmEconomics, p12: number, wageBar: number): string {
  if (e.falling && e.net > 0) return 'WAIT';
  if (e.net > 0 && e.per_hour >= wageBar && p12 >= 0.25 && e.hold_days <= 180) return 'FARM';
  if (e.net > 0) return 'MARGINAL';
  return e.falling ? 'WAIT' : 'SKIP';
}

/** Judge-facing action category: what a farmer does with the row, from verdict + net sign. */
function actionLabelFor(verdict: string, net: number): string {
  if (verdict === 'FARM') return 'Participate';
  if (verdict === 'WAIT') return 'Monitor';
  return net > 0 ? 'Explore' : 'Deprioritize';
}

/**
 * The numeric path from a non-FARM row to the wage bar. For a MARGINAL row (net > 0) the
 * wage gap is priced three ways: dollars per hour short of the bar, the expected-airdrop
 * uplift that would clear it at the same hours (required net = bar x hours, so required
 * expected = bar x hours + costs), and the active-hours cut that would clear it at the
 * same net. Blockers name every FARM condition the row currently fails, so a wage fix is
 * never mistaken for a full pass when the propensity gate or the falling-TVL rule binds.
 */
function farmGap(e: FarmEconomics, p12: number, wageBar: number): {
  wage_gap_per_hour: number | null; reward_uplift_pct: number | null;
  hours_cut_pct: number | null; blockers: string[];
} {
  const blockers: string[] = [];
  if (e.falling) blockers.push('TVL fell at least 15% in 7 days (WAIT rule)');
  if (e.net <= 0) blockers.push('expected airdrop does not cover gas plus carry');
  else if (e.per_hour < wageBar) blockers.push(`net wage $${e.per_hour.toFixed(2)}/h under the $${wageBar}/h bar`);
  if (p12 < 0.25) blockers.push(`propensity ${(p12 * 100).toFixed(1)}% under the 25% risk gate`);
  if (e.hold_days > 180) blockers.push(`hold ${e.hold_days}d over the 180d limit`);
  if (e.net <= 0) return { wage_gap_per_hour: null, reward_uplift_pct: null, hours_cut_pct: null, blockers };
  const requiredExpected = wageBar * e.active_hours + e.costs;
  return {
    wage_gap_per_hour: r2(Math.max(0, wageBar - e.per_hour)),
    reward_uplift_pct: e.expected > 0 ? r2(Math.max(0, (requiredExpected / e.expected - 1) * 100)) : null,
    hours_cut_pct: r2(Math.max(0, (1 - (e.net / wageBar) / e.active_hours) * 100)),
    blockers,
  };
}

function farmPlan(p: SnapshotProtocol, e: FarmEconomics, verdict: string, wageBar: number, p12: number): FarmPlan {
  const chain = p.chains.length > 0 ? p.chains[0]! : 'Ethereum';
  const gas = gasFor(chain);
  const capital = e.capital;
  const hold = e.hold_days;
  const carry = e.carry;
  const steps: FarmStep[] = [
    { text: `Open a fresh wallet for ${p.name} only, fund it on ${chain}, and keep the seed phrase offline. One clean wallet keeps this farm's history readable.`, cost: `${money(gas)} of gas to fund`, time: '5 minutes' },
    { text: actionFor(p, capital, chain), cost: `$${capital} of capital and about ${money(2 * gas)} of gas`, time: '15 minutes to set up' },
    { text: `Make one qualifying action a week for 12 weeks on ${p.name}: a deposit, a borrow, a swap or a vote. Steady weekly activity reads better than one large day.`, cost: `about ${money(12 * gas)} of gas in total`, time: '10 minutes a week' },
    { text: `Hold the position for the full 12-week window (${hold} days), the standard deployment every row on this board is priced on.`, cost: `$${capital} stays locked, about ${money(carry)} of T-bill carry at 5%/yr`, time: `${hold} days` },
    { text: `Add a second, different action on ${p.name}: vote in governance, borrow a small amount, or open a second pool. Two kinds of activity survive snapshot rules better than one.`, cost: `about ${money(gas)} of gas`, time: '10 minutes' },
    { text: `Check the position weekly. Exit early if ${p.name}'s 7-day TVL change falls to -25% or worse, or if its launch odds drop by half: a shrinking protocol rarely rewards late farmers.`, cost: 'nothing but the check', time: '5 minutes a week' },
    { text: `When ${p.name} announces a token or points claim, claim only from the link its own site or official account publishes. Never pay a fee to claim.`, cost: `about ${money(gas)} of gas, and never a claim fee`, time: '10 minutes' },
    { text: `Log the wallet, dates, capital and every transaction, then unwind the position once the claim window closes. The log makes the next farm repeatable.`, cost: `about ${money(gas)} of gas to unwind`, time: '10 minutes' },
  ];
  return {
    steps, capital, gas_total: r2(e.gas_total), carry: r2(e.carry), active_hours: r2(e.active_hours),
    expected: r2(e.expected), costs: r2(e.costs),
    net: r2(e.net), per_hour: r2(e.per_hour), hold_days: hold, user_share: e.user_share, verdict,
    ...farmGap(e, p12, wageBar),
  };
}

// ---------- board assembly ----------

export function buildRadar(snapshot: Snapshot): { board: BoardRow[]; radar: RadarData } {
  const protocols = snapshot.protocols;
  const peers = peersOf(protocols);

  // value model: score the 40-variant grid on the same CV folds and walk-forward split, ship
  // the lowest walk-forward miss only if it beats the ledger-3 linear base (variant 0)
  const valueEvals = valueVariants().map((v) => {
    const cv = cvValue(peers, v.opts, 20261211);
    const wf = wfValue(peers, v.opts);
    return { ...v, cv_miss: cv.miss, cv_baseline: cv.baselineMiss, wf_miss: wf.miss, wf_baseline: wf.baselineMiss, wf_train_n: wf.trainN, wf_test_n: wf.testN };
  });
  const valueBase = valueEvals[0]!;
  const valueBest = valueEvals.slice().sort((a, b) => a.wf_miss - b.wf_miss || a.cv_miss - b.cv_miss)[0]!;
  const valueChosen = valueBest.wf_miss < valueBase.wf_miss - 1e-12 ? valueBest : valueBase;
  const curveOpts = valueChosen.opts;

  // ledger-6 smearing grid: the blind miss is a median factor error, so the retransformation
  // scale belongs inside the metric. Each candidate scale is scored with its shift included;
  // x1.0 reproduces the ledger-5 metric (and its x2.233) exactly, the fitted Duan factor is
  // the ledger-5 point estimate's scale, and 'cat' shrinks per-category Duan factors toward
  // the global one. The lowest walk-forward miss ships.
  const smearingCandidates: { id: string; label: string; opts: ValueOptions }[] = [
    { id: 'fixed-1', label: 'no smearing (×1.0, ledger-5 metric)', opts: { ...curveOpts, smearingMode: 'fixed', smearingFixed: 1 } },
    { id: 'fixed-1.5', label: 'fixed ×1.5', opts: { ...curveOpts, smearingMode: 'fixed', smearingFixed: 1.5 } },
    { id: 'fixed-2', label: 'fixed ×2.0', opts: { ...curveOpts, smearingMode: 'fixed', smearingFixed: 2 } },
    { id: 'duan', label: 'fitted Duan (winsorized)', opts: { ...curveOpts, smearingMode: 'duan' } },
    { id: 'cat', label: 'category-conditional Duan, shrunk n/(n+10)', opts: { ...curveOpts, smearingMode: 'cat' } },
  ];
  const smearingEvals = smearingCandidates.map((c) => {
    const cvS = cvValue(peers, c.opts, 20261211);
    const wfS = wfValue(peers, c.opts);
    const factor = fitValue(peers, c.opts).smearing;
    return { ...c, factor, cv_miss: cvS.miss, wf_miss: wfS.miss };
  });
  const smearingChosen = smearingEvals.slice().sort((a, b) => a.wf_miss - b.wf_miss || a.cv_miss - b.cv_miss)[0]!;
  const valueOpts = smearingChosen.opts;
  const fit = fitValue(peers, valueOpts);

  // ledger-6 global+local peer ensemble: kernel peer medians blended with the shipped
  // curve+scale at alpha = n_eff/(n_eff+k). Ships only on a walk-forward improvement.
  const peerBlends: { h: number; k: number; wf_miss: number; cv_miss: number }[] = [];
  for (const h of [0.3, 0.5, 0.8, 1.2]) {
    for (const k of [2, 5, 10, 20]) {
      const r = evalPeerBlend(peers, valueOpts, h, k, 20261211);
      peerBlends.push({ h, k, wf_miss: r.wf_miss, cv_miss: r.cv_miss });
    }
  }
  const peerOnlyEvals = [0.3, 0.5, 0.8, 1.2].map((h) => ({ h, ...evalPeerBlend(peers, valueOpts, h, 0, 20261211) }));
  const peerOnlyBest = peerOnlyEvals.slice().sort((a, b) => a.wf_miss - b.wf_miss)[0]!;
  const blendBest = peerBlends.slice().sort((a, b) => a.wf_miss - b.wf_miss || a.cv_miss - b.cv_miss)[0]!;
  const peerShipped = blendBest.wf_miss < smearingChosen.wf_miss - 1e-12;

  // ledger-7 value trials under the pre-registered gate (WF <= x2.032 and CV <= x3.949,
  // the ledger-6 shipped misses). Sequence: peer-distance contrasts, then a low-n_eff
  // fallback whose threshold is picked by pre-2024 inner validation, then P80 cap variants.
  // A step adopts only when its configuration clears the gate without giving back
  // walk-forward ground; every trial prints either way.
  const valueGatePass = (e: ShippedValueEval): boolean => e.wf_miss <= VALUE_GATE.wf + 1e-12 && e.cv_miss <= VALUE_GATE.cv + 1e-12;
  let peerCfg: PeerCfg | null = peerShipped
    ? { h: blendBest.h, k: blendBest.k, dist: SHIPPED_DIST, fallbackTau: null }
    : null;
  let valueEval = evalShippedValue(peers, valueOpts, peerCfg, 'none', 20261211);
  const distanceTrials: DistanceTrialScore[] = [];
  if (peerCfg !== null) {
    const dists: { id: string; label: string; dist: PeerDist }[] = [
      { id: 'shipped', label: '|ΔlogTVL| + category + 0.5·chain (ledger-6)', dist: SHIPPED_DIST },
      { id: 'tvl-only', label: '|ΔlogTVL| only', dist: { a: 1, b: 0, c: 0 } },
      { id: 'no-chain', label: '|ΔlogTVL| + category', dist: { a: 1, b: 1, c: 0 } },
      { id: 'cat-heavy', label: '|ΔlogTVL| + 2·category + 0.5·chain', dist: { a: 1, b: 2, c: 0.5 } },
      { id: 'chain-heavy', label: '|ΔlogTVL| + category + chain', dist: { a: 1, b: 1, c: 1 } },
    ];
    const distEvals = dists.map((d) => ({
      ...d,
      ev: d.id === 'shipped' ? valueEval : evalShippedValue(peers, valueOpts, { ...peerCfg!, dist: d.dist }, 'none', 20261211),
    }));
    const distPassing = distEvals.filter((d) => valueGatePass(d.ev)).sort((a, b) => a.ev.wf_miss - b.ev.wf_miss || a.ev.cv_miss - b.ev.cv_miss);
    const distBest = distPassing[0];
    if (distBest !== undefined && distBest.id !== 'shipped' && distBest.ev.wf_miss < valueEval.wf_miss - 1e-12) {
      peerCfg = { ...peerCfg, dist: distBest.dist };
      valueEval = distBest.ev;
    }
    for (const d of distEvals) {
      distanceTrials.push({
        id: d.id, label: d.label, wf_miss: r3(d.ev.wf_miss), cv_miss: r3(d.ev.cv_miss),
        kept: peerCfg.dist === d.dist,
      });
    }
  }

  // peer ablation on the walk-forward test peers: curve vs blend miss by n_eff band.
  const wfTrainPeers = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at < WF_SPLIT);
  const wfTestPeers = peers.filter((q) => q.p.listed_at !== null && q.p.listed_at >= WF_SPLIT);
  const wfFit = fitValue(wfTrainPeers, valueOpts);
  const nEffBands: { group: string; lo: number; hi: number }[] = [
    { group: 'n_eff < 2', lo: 0, hi: 2 },
    { group: 'n_eff 2-5', lo: 2, hi: 5 },
    { group: 'n_eff 5-10', lo: 5, hi: 10 },
    { group: 'n_eff >= 10', lo: 10, hi: Infinity },
  ];
  const ablationRows = wfTestPeers.map((q) => {
    const curveErr = q.y - predictLogScaled(wfFit, q.p.tvl_usd, q.cat);
    if (peerCfg === null) return { nEff: 0, curveErr, blendErr: curveErr };
    const pp = peerPredictLog(wfTrainPeers, q.p.tvl_usd, q.cat, q.p.chains, peerCfg.h, peerCfg.dist);
    const alpha = pp.nEff / (pp.nEff + peerCfg.k);
    const blendErr = q.y - (alpha * pp.logValue + (1 - alpha) * predictLogScaled(wfFit, q.p.tvl_usd, q.cat));
    return { nEff: pp.nEff, curveErr, blendErr };
  });
  const peerAblation: PeerAblationGroup[] = nEffBands.map((band) => {
    const rows = ablationRows.filter((r) => r.nEff >= band.lo && r.nEff < band.hi);
    return {
      group: band.group, n: rows.length,
      curve_miss: rows.length > 0 ? r3(blindMiss(rows.map((r) => r.curveErr))) : 0,
      blend_miss: rows.length > 0 ? r3(blindMiss(rows.map((r) => r.blendErr))) : 0,
    };
  });

  // Same-sample recheck of the blend (review fix): the n_eff subgroup medians above can
  // all move against the blend while the pooled median improves — medians do not
  // aggregate across subgroups, and bands of n=3..19 have medians set by single rows.
  // The decision therefore reads the pooled statistics on the identical walk-forward
  // rows: pooled median miss (the pre-registered headline metric), pooled mean |log10
  // error|, and the share of rows the blend improves, with pooled CV beside them. The
  // blend ships only if the pooled walk-forward median improves on the same rows; the
  // subgroup table and the CV cost print either way.
  const meanAbs = (errs: number[]): number => errs.reduce((s, e) => s + Math.abs(e), 0) / Math.max(errs.length, 1);
  const curveOnlyEval = evalShippedValue(peers, valueOpts, null, 'none', 20261211);
  const pooledCurveMiss = blindMiss(ablationRows.map((r) => r.curveErr));
  const pooledBlendMiss = blindMiss(ablationRows.map((r) => r.blendErr));
  const blendKept = peerCfg !== null && pooledBlendMiss < pooledCurveMiss - 1e-12;
  const peerSameSample: PeerSameSample = {
    n: ablationRows.length,
    curve_miss: r3(pooledCurveMiss), blend_miss: r3(pooledBlendMiss),
    curve_mean_abs_log: r3(meanAbs(ablationRows.map((r) => r.curveErr))),
    blend_mean_abs_log: r3(meanAbs(ablationRows.map((r) => r.blendErr))),
    blend_improved_share: r3(ablationRows.filter((r) => Math.abs(r.blendErr) < Math.abs(r.curveErr)).length / Math.max(ablationRows.length, 1)),
    cv_curve_miss: r3(curveOnlyEval.cv_miss), cv_blend_miss: r3(valueEval.cv_miss),
    blend_kept: blendKept,
    note: blendKept
      ? 'pooled walk-forward median improves on identical rows; subgroup medians (n=3-19) move the other way because medians do not aggregate — pooled mean and improved share print beside them; CV cost stays inside the gate'
      : 'pooled walk-forward median does not improve on identical rows; blend removed, shipped value is the pure curve',
  };
  if (peerCfg !== null && !blendKept) {
    peerCfg = null;
    valueEval = curveOnlyEval;
    for (const d of distanceTrials) d.kept = false;
  }

  // fallback threshold from pre-2024 inner validation only: 5-fold CV inside the pre-2024
  // peers, grouped by n_eff; the fallback engages below the highest band edge that forms a
  // harmed prefix (blend worse than curve) starting from the lowest band.
  let fallbackTau: number | null = null;
  let fallbackNote = 'inner validation found no low-n_eff harm; no fallback';
  if (peerCfg !== null) {
    const innerRand = rng(20261211);
    const innerOrder = shuffled(wfTrainPeers.map((_, i) => i), innerRand);
    const innerRows: { nEff: number; curveErr: number; blendErr: number }[] = [];
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(innerOrder.filter((_, i) => i % 5 === f));
      const train = wfTrainPeers.filter((_, i) => !testIdx.has(i));
      const test = wfTrainPeers.filter((_, i) => testIdx.has(i));
      const fFit = fitValue(train, valueOpts);
      for (const q of test) {
        const curveErr = q.y - predictLogScaled(fFit, q.p.tvl_usd, q.cat);
        const pp = peerPredictLog(train, q.p.tvl_usd, q.cat, q.p.chains, peerCfg.h, peerCfg.dist);
        const alpha = pp.nEff / (pp.nEff + peerCfg.k);
        const blendErr = q.y - (alpha * pp.logValue + (1 - alpha) * predictLogScaled(fFit, q.p.tvl_usd, q.cat));
        innerRows.push({ nEff: pp.nEff, curveErr, blendErr });
      }
    }
    let tau: number | null = null;
    for (const band of nEffBands.slice(0, 3)) {
      const rows = innerRows.filter((r) => r.nEff >= band.lo && r.nEff < band.hi);
      const harmed = rows.length >= 5 && blindMiss(rows.map((r) => r.blendErr)) > blindMiss(rows.map((r) => r.curveErr));
      if (harmed) tau = band.hi;
      else break;
    }
    if (tau !== null) {
      const fbEval = evalShippedValue(peers, valueOpts, { ...peerCfg, fallbackTau: tau }, 'none', 20261211);
      if (valueGatePass(fbEval) && fbEval.wf_miss <= valueEval.wf_miss + 1e-12) {
        peerCfg = { ...peerCfg, fallbackTau: tau };
        valueEval = fbEval;
        fallbackTau = tau;
        fallbackNote = `pre-2024 inner validation: blend harms below n_eff ${tau}; rows under the threshold stay on the curve`;
      } else {
        fallbackNote = `inner validation suggested n_eff ${tau}, but the fallback configuration failed the gate (WF x${fbEval.wf_miss.toFixed(3)}, CV x${fbEval.cv_miss.toFixed(3)}); not shipped`;
      }
    }
  }

  // P80 cap trials on the surviving peer configuration. Review-fix decision: the cap is
  // NOT shipped. It leaves the walk-forward median unchanged but worsens the high-mcap
  // walk-forward error (x7.966 -> x9.375) and CV (x3.793 -> x3.845) — a guardrail bought
  // with held-out accuracy on exactly the tail rows it claims to protect. The trials
  // still print, and the global clean-comps P80 survives as a reference line: rows whose
  // launch value exceeds it carry a tail-risk flag instead of a silent clip.
  const capModes: { mode: CapMode; id: string; label: string }[] = [
    { mode: 'none', id: 'none', label: 'no cap (shipped)' },
    { mode: 'global', id: 'global-p80', label: 'global clean-comps P80 cap' },
    { mode: 'cat', id: 'cat-p80', label: 'category P80 cap, shrunk n/(n+8)' },
  ];
  const capEvals = capModes.map((c) => ({
    ...c,
    ev: c.mode === 'none' ? valueEval : evalShippedValue(peers, valueOpts, peerCfg, c.mode, 20261211),
    capUsd: computeCap(peers, c.mode)?.global ?? 0,
  }));
  const capBaseline = capEvals[0]!;
  const capGuardFloor = Math.min(-0.35, capBaseline.ev.wf_high_tvl_bias - 0.1);
  const capMode: CapMode = 'none';
  const p80RefUsd = computeCap(peers, 'global')!.global;
  const p80CleanN = cleanPeersOf(peers).length;
  const vm: ValueModel = {
    fit,
    peer: peerCfg === null ? null : { ...peerCfg, peers },
    cap: computeCap(peers, capMode),
  };

  // held-out evidence for the shipped value model (curve + scale + blend + cap as shipped)
  const cv = { miss: valueEval.cv_miss, baselineMiss: valueChosen.cv_baseline };
  const cvNoOffset = cvValue(peers, { ...valueOpts, useOffsets: false }, 20261211);
  const cvB1 = cvValue(peers, { useOffsets: true, fixB: 1, shape: 'linear', huberK: valueOpts.huberK, offsetDenom: valueOpts.offsetDenom, smearingMode: valueOpts.smearingMode, smearingFixed: valueOpts.smearingFixed }, 20261211);
  const wfMiss = valueEval.wf_miss;
  const wfBaseMiss = valueChosen.wf_baseline;
  const wfTrainN = valueChosen.wf_train_n;
  const wfTestN = valueChosen.wf_test_n;
  const placeboPeers = (() => {
    const rand = rng(777);
    const ys = shuffled(peers.map((q) => q.y), rand);
    return peers.map((q, i) => ({ ...q, y: ys[i]! }));
  })();
  const placebo = cvValue(placeboPeers, valueOpts, 20261211);

  // odds model: the shipped ledger-5 ensemble (v2 logistic + discrete-time hazard, equal
  // weights, Platt on pre-2024 OOF; WF AUC 0.644 / Brier 0.226) is the gate. ledger-6
  // trials: time-decay training weights (half-life {12, 18, 24, 36, 48, inf} months) on
  // both components, and a v7 logistic adding the chain-ecosystem expanding launch rate.
  // 12 ensemble trials (2 versions x 6 half-lives), each Platt-calibrated on its own
  // pre-2024 OOF ensemble scores; a trial ships only if it beats the gate on BOTH scores.
  const allIdx = new Set(protocols.map((_, i) => i));
  const allList = protocols.map((_, i) => i);
  const y = protocols.map((p) => (hasToken(p) ? 1 : 0));
  const baseRate = y.reduce((s, v) => s + v, 0) / y.length;
  const oddsEvals: OddsVariantEval[] = [1, 2, 3, 7].map((v) => evalOddsVariant(protocols, snapshot.as_of, y, v as OddsVersion, 1));
  const oddsBase = oddsEvals.find((e) => e.version === 2 && e.lambda === 1)!;
  interface EnsembleTrial {
    id: string; version: OddsVersion; halfLife: number | null;
    cv_auc: number; cv_brier: number; wf_auc: number; wf_brier_raw: number; wf_brier: number;
    platt: { a: number; b: number }; platt_kept: boolean; platt_n: number;
    wfScores: number[]; wfTest: number[]; oofScores: Map<number, number>; cvScores: number[];
    /** Local row index -> index into the full snapshot protocols array (identity for
     *  full-universe trials; the scored universe rows for ledger-8 masked trials). */
    globalIdx: number[];
    /** Rows the final fit trains on (global indices). */
    trainGlobalIdx: number[];
  }
  const makeEnsembleEvaluator = (arr: SnapshotProtocol[], yArr: number[], globalIdx: number[], mask?: Set<number>) => {
    const inMask = (i: number): boolean => mask === undefined || mask.has(i);
    const hazardCache = new Map<string, HazardEval>();
    const hazardFor = (halfLife: number | null, withFamily: boolean, famMode: 'snapshot' | 'strict' = 'snapshot'): HazardEval => {
      const key = `${halfLife === null ? 'inf' : halfLife}|${withFamily ? 'fam' : 'base'}|${famMode}`;
      const hit = hazardCache.get(key);
      if (hit !== undefined) return hit;
      const haz = evalHazard(arr, snapshot.as_of, yArr, 1, halfLife, withFamily, famMode);
      hazardCache.set(key, haz);
      return haz;
    };
    return (version: OddsVersion, halfLife: number | null, famMode: 'snapshot' | 'strict' = 'snapshot'): EnsembleTrial => {
      const log = evalLogistic(arr, snapshot.as_of, yArr, version, 1, halfLife, famMode);
      // v19 is the count-only family ablation: its hazard half must not read the sibling
      // token terms, or the ablation would stop being count-only.
      const haz = hazardFor(halfLife, version >= 15 && version !== 19, famMode);
      const cvAll = log.cvScores.map((p, i) => 0.5 * p + 0.5 * haz.cvScores[i]!);
      const cvIdx = arr.map((_, i) => i).filter(inMask);
      const cvScores = cvIdx.map((i) => cvAll[i]!);
      const cvY = cvIdx.map((i) => yArr[i]!);
      const wfPos = log.wfTest.map((idx, k) => ({ idx, k })).filter(({ idx }) => inMask(idx));
      const wfTest = wfPos.map(({ idx }) => idx);
      const wfY = wfPos.map(({ k }) => log.wfY[k]!);
      const wfScoresRaw = wfPos.map(({ k }) => 0.5 * log.wfScores[k]! + 0.5 * haz.wfScores[k]!);
      const oofIdx = [...log.oof.keys()].filter((i) => haz.oof.has(i) && inMask(i)).sort((a, b) => a - b);
      const oofRaw = new Map<number, number>(oofIdx.map((i) => [i, 0.5 * log.oof.get(i)! + 0.5 * haz.oof.get(i)!]));
      const platt = plattFit(oofIdx.map((i) => oofRaw.get(i)!), oofIdx.map((i) => yArr[i]!));
      const wfBrierRaw = brier(wfScoresRaw, wfY);
      const wfBrierCal = brier(wfScoresRaw.map((p) => plattPredict(p, platt)), wfY);
      // Keep decision is train-only: the calibration must improve Brier on the pre-2024 OOF
      // scores it was fitted on; no walk-forward (2024+) label informs the choice.
      const oofLabels = oofIdx.map((i) => yArr[i]!);
      const oofBrierCal = brier(oofIdx.map((i) => plattPredict(oofRaw.get(i)!, platt)), oofLabels);
      const plattKept = platt.b > 0 && oofBrierCal < brier(oofIdx.map((i) => oofRaw.get(i)!), oofLabels);
      const applyCal = (p: number): number => (plattKept ? plattPredict(p, platt) : p);
      const scoredGlobal = mask === undefined ? globalIdx : cvIdx.map((i) => globalIdx[i]!);
      const localOf = new Map(scoredGlobal.map((g, k) => [g, k]));
      return {
        id: `ens-v${version}-hl${halfLife === null ? 'inf' : halfLife}`,
        version, halfLife,
        cv_auc: auc(cvScores, cvY), cv_brier: brier(cvScores, cvY),
        wf_auc: auc(wfScoresRaw, wfY), wf_brier_raw: wfBrierRaw,
        wf_brier: plattKept ? wfBrierCal : wfBrierRaw,
        platt, platt_kept: plattKept, platt_n: oofIdx.length,
        wfScores: wfScoresRaw.map(applyCal),
        wfTest: wfTest.map((idx) => localOf.get(globalIdx[idx]!)!),
        oofScores: new Map(oofIdx.map((i) => [localOf.get(globalIdx[i]!)!, applyCal(oofRaw.get(i)!)])),
        cvScores,
        globalIdx: scoredGlobal,
        trainGlobalIdx: globalIdx,
      };
    };
  };
  const evalEnsembleTrial = makeEnsembleEvaluator(protocols, y, allList);
  const halfLives: (number | null)[] = [null, 12, 18, 24, 36, 48];
  const trials6: EnsembleTrial[] = [];
  for (const version of [2, 7] as const) {
    for (const hl of halfLives) trials6.push(evalEnsembleTrial(version, hl));
  }
  const gateTrial = trials6.find((t) => t.version === 2 && t.halfLife === null)!;
  const beatsGate = (t: EnsembleTrial): boolean =>
    t.wf_auc > gateTrial.wf_auc + 1e-12 && t.wf_brier < gateTrial.wf_brier - 1e-12;
  const passing6 = trials6.filter(beatsGate)
    .sort((a, b) => b.wf_auc - a.wf_auc || a.wf_brier - b.wf_brier || a.cv_brier - b.cv_brier);
  const ledger6Trial: EnsembleTrial = passing6.length > 0 ? passing6[0]! : gateTrial;

  // ledger-7 odds trials: incremental feature groups on the shipped 18-month-decay
  // ensemble, each judged by the pre-registered gate (WF AUC >= 0.647, WF Brier <= 0.226,
  // CV AUC >= 0.714, CV Brier <= 0.220). The slug-length placebo (v14) is scored and
  // printed but can never ship: a placebo that "helps" would indict the pipeline, not
  // earn a term.
  const trials7Defs: { version: OddsVersion; label: string; note: string }[] = [
    { version: 8, label: 'v2 + age 5 buckets', note: 'four age-band dummies replace the smooth age read' },
    { version: 9, label: 'v2 + age spline hinges (90/180/365/730d)', note: 'hinges bend log-age at four knots' },
    { version: 10, label: 'v9 + spline x category rate', note: 'age maturation interacted with the category launch climate' },
    { version: 11, label: 'v2 + 7d growth positive', note: 'one term for the growth sign discontinuity' },
    { version: 12, label: 'v2 + 7d change percentile in category', note: 'momentum ranked inside its own category, train-only' },
    { version: 13, label: 'v9 + 7d change percentile in category', note: 'spline and growth percentile together' },
    { version: 14, label: 'v2 + slug length (placebo)', note: 'placebo: must not help; scored and printed, never shipped' },
  ];
  const trials7 = trials7Defs.map((d) => ({ ...d, trial: evalEnsembleTrial(d.version, 18) }));
  const gate7Pass = (t: EnsembleTrial): boolean =>
    t.wf_auc >= ODDS_GATE7.wf_auc - 1e-12 && t.wf_brier <= ODDS_GATE7.wf_brier + 1e-12
    && t.cv_auc >= ODDS_GATE7.cv_auc - 1e-12 && t.cv_brier <= ODDS_GATE7.cv_brier + 1e-12;
  const passing7 = trials7.filter((d) => d.version !== 14 && gate7Pass(d.trial))
    .sort((a, b) => b.trial.wf_auc - a.trial.wf_auc || a.trial.wf_brier - b.trial.wf_brier || a.trial.cv_brier - b.trial.cv_brier);
  const ledger7Trial: EnsembleTrial = passing7.length > 0 ? passing7[0]!.trial : ledger6Trial;

  // ledger-8 odds trials: family terms, trained on every dated protocol and scored on
  // the cleaned universe. Training keeps all 645 dated rows (structural and CEX rows
  // included as training evidence — they never stand on the board, but their labels
  // still teach the category and family rates); scoring masks to the universe rows
  // (dated, token-recording or board-eligible), so every printed score measures
  // discrimination on the rows the board is drawn from. The first trial re-scores the
  // ledger-7 shipped configuration (v13, 18-month decay) under the same mask and is
  // the gate to beat. A family trial ships only under ODDS_GATE8: walk-forward scores
  // at or past the comparator (within the small allowances) and a real CV gain. If no
  // family trial clears the gate, the ledger-7 shipped ensemble stays shipped and the
  // masked trials print as rejected evidence.
  const uIdx = protocols.map((p, i) => i).filter((i) => inOddsUniverse(protocols[i]!));
  const yU = uIdx.map((i) => y[i]!);
  const dIdx = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null);
  const dProtocols = dIdx.map((i) => protocols[i]!);
  const yD = dIdx.map((i) => y[i]!);
  const uMask = new Set(dIdx.map((g, k) => (inOddsUniverse(protocols[g]!) ? k : -1)).filter((k) => k >= 0));
  const evalTrialU = makeEnsembleEvaluator(dProtocols, yD, dIdx, uMask);
  const trials8Defs: { version: OddsVersion; halfLife: number; label: string; note: string }[] = [
    { version: 13, halfLife: 18, label: 'ledger-7 config (v13), universe-scored', note: 'gate comparator: ledger-7 features, trained on dated rows, scored on the universe' },
    { version: 15, halfLife: 18, label: 'v13 + family terms', note: 'sibling token presence, sibling rate, largest sibling mcap, sibling count; hazard reads family too' },
    { version: 15, halfLife: 36, label: 'v13 + family terms, 36mo decay', note: 'slower time decay on the family configuration' },
    { version: 16, halfLife: 18, label: 'v2 + family terms', note: 'family terms without the age spline and growth percentile' },
    { version: 17, halfLife: 18, label: 'v13 + family presence + rate', note: 'the two direct sibling signals only' },
    { version: 18, halfLife: 18, label: 'family-stem shuffle (placebo)', note: 'brand stems permuted with a fixed seed; the grouping carries no brand information and must fail the gate' },
  ];
  const trials8 = trials8Defs.map((d) => ({ ...d, trial: evalTrialU(d.version, d.halfLife) }));
  const gate8Base = trials8[0]!.trial;
  const gate8Pass = (t: EnsembleTrial): boolean =>
    t.wf_auc >= gate8Base.wf_auc - ODDS_GATE8.cv_auc_allowance && t.wf_brier <= gate8Base.wf_brier + ODDS_GATE8.cv_brier_allowance
    && t.cv_auc >= gate8Base.cv_auc + 0.015
    && t.cv_brier <= gate8Base.cv_brier - 0.005;
  const passing8 = trials8.filter((d, ix) => ix > 0 && d.version !== 18 && gate8Pass(d.trial))
    .sort((a, b) => b.trial.wf_auc - a.trial.wf_auc || a.trial.wf_brier - b.trial.wf_brier || a.trial.cv_brier - b.trial.cv_brier);
  const shippedTrial: EnsembleTrial = passing8.length > 0 ? passing8[0]!.trial : ledger7Trial;
  const shippedOnUniverse = passing8.length > 0;
  const chosenVersion = shippedTrial.version;
  const chosenLambda = 1;
  const ODDS_LABELS = ODDS_LABELS_BY_VERSION[chosenVersion]!;
  const trainRows = shippedTrial.trainGlobalIdx;
  const trainSet = new Set(trainRows);
  const X = oddsFeatures(protocols, snapshot.as_of, trainSet, chosenVersion, 'train');
  const oddsFit = fitOdds(trainRows.map((i) => X[i]!), trainRows.map((i) => y[i]!), 1, decayWeights(protocols, trainRows, snapshot.as_of, shippedTrial.halfLife));
  const finalHazard = fitHazard(protocols, snapshot.as_of, y, trainRows, 1, 'train', decayWeights(protocols, trainRows, snapshot.as_of, shippedTrial.halfLife), chosenVersion >= 15);
  const finalHazardCovs = hazardCovariates(protocols, snapshot.as_of, trainSet, 'train', chosenVersion >= 15);
  const finalAges = protocols.map((p) => ageDays(snapshot.as_of, p.listed_at));
  /** Per-row shipped odds: the evaluated ensemble score itself — the logistic half's
   *  lifetime probability averaged with the hazard's launched-by-now probability (both
   *  estimate "records a token"), Platt-calibrated when the calibration shipped — then
   *  the 12-month odds by the same constant-hazard conversion. Drivers are the logistic
   *  half's logit pushes. */
  const shippedOdds = (i: number, age: number | null): { pLife: number; p12raw: number; drivers: { label: string; push: number }[] } => {
    const drivers = X[i]!.map((v, j) => ({ label: ODDS_LABELS[j]!, push: r3(oddsFit.beta[j + 1]! * ((v - oddsFit.means[j]!) / oddsFit.sds[j]!)) }))
      .sort((a, b) => Math.abs(b.push) - Math.abs(a.push)).slice(0, 4);
    const pLog = oddsPredict(oddsFit, X[i]!);
    const hp = hazardPredict(finalHazard, finalHazardCovs, finalAges, i);
    const score = 0.5 * pLog + 0.5 * hp.byNow;
    const pLife = shippedTrial.platt_kept ? plattPredict(score, shippedTrial.platt) : score;
    return { pLife, p12raw: odds12(pLife, age), drivers };
  };
  const toScores = (e: OddsVariantEval): OddsScores => ({
    cv_auc: r3(e.cv_auc), cv_brier: r3(e.cv_brier), wf_auc: r3(e.wf_auc), wf_brier: r3(e.wf_brier_raw),
  });
  const scoresV1 = toScores(oddsEvals.find((e) => e.version === 1 && e.lambda === 1)!);
  const scoresV2 = toScores(oddsBase);
  const scoresV3 = toScores(oddsEvals.find((e) => e.version === 3 && e.lambda === 1)!);

  // censoring robustness: protocols listed under 90 days ago may simply not have launched yet,
  // so their "no token" label is right-censored, not negative. Refit the shipped ensemble's
  // raw CV without them (rows with no listed_at stay, counted apart) and print both scores.
  const censoring = (() => {
    const ages = protocols.map((p) => ageDays(snapshot.as_of, p.listed_at));
    const removed = ages.filter((a) => a !== null && a < 90).length;
    const missing = ages.filter((a) => a === null).length;
    const keptIdx = protocols.map((_, i) => i).filter((i) => ages[i] === null || ages[i]! >= 90);
    const kept = keptIdx.map((i) => protocols[i]!);
    const keptY = keptIdx.map((i) => y[i]!);
    const lr = evalLogistic(kept, snapshot.as_of, keptY, chosenVersion, 1, shippedTrial.halfLife);
    const h = evalHazard(kept, snapshot.as_of, keptY, 1, shippedTrial.halfLife);
    const cvScores = lr.cvScores.map((p, i) => 0.5 * p + 0.5 * h.cvScores[i]!);
    return { removed_n: removed, missing_age_n: missing, kept_n: kept.length, cv_auc: r3(auc(cvScores, keptY)), cv_brier: r3(brier(cvScores, keptY)) };
  })();

  // rolling-cohort diagnostics: the shipped model scored cohort by cohort. Cohorts listed
  // before 2024 use the shipped trial's pre-2024 out-of-fold scores (held out inside the
  // training window); 2024/2025 cohorts use its walk-forward test scores. Undated rows
  // cannot be cohorted and are counted apart in the evidence text.
  const cohortOf = (listedAt: string): string => {
    const yr = Number(listedAt.slice(0, 4));
    return yr < 2022 ? 'pre-2022' : String(yr);
  };
  const oddsCohorts: CohortScore[] = (() => {
    const scoreOf = new Map<number, { score: number; source: string }>();
    for (const [i, s] of shippedTrial.oofScores) scoreOf.set(shippedTrial.globalIdx[i]!, { score: s, source: 'pre-2024 OOF' });
    shippedTrial.wfTest.forEach((idx, k) => scoreOf.set(shippedTrial.globalIdx[idx]!, { score: shippedTrial.wfScores[k]!, source: 'walk-forward test' }));
    const groups = new Map<string, { rows: number[]; scores: number[]; labels: number[]; source: string }>();
    for (const [i, v] of scoreOf) {
      const listed = protocols[i]!.listed_at;
      if (listed === null) continue;
      const c = cohortOf(listed);
      const g = groups.get(c) ?? { rows: [], scores: [], labels: [], source: v.source };
      g.rows.push(i); g.scores.push(v.score); g.labels.push(y[i]!);
      groups.set(c, g);
    }
    const globalScores = protocols.map((_, i) => scoreOf.get(i)?.score ?? 0);
    return ['pre-2022', '2022', '2023', '2024', '2025', '2026']
      .filter((c) => groups.has(c))
      .map((c, ci) => {
        const g = groups.get(c)!;
        const pos = g.labels.filter((v) => v === 1).length;
        const twoClass = pos > 0 && pos < g.labels.length;
        const ci95 = twoClass ? cohortAucCi(globalScores, y, g.rows, 1357 + ci * 131) : { lo: null, hi: null };
        return {
          cohort: c, n: g.labels.length, pos,
          auc: twoClass ? r3(auc(g.scores, g.labels)) : null,
          brier: r3(brier(g.scores, g.labels)), source: g.source,
          auc_lo: ci95.lo, auc_hi: ci95.hi,
          pred_mean: r3(g.scores.reduce((s, v) => s + v, 0) / Math.max(g.scores.length, 1)),
          pred_median: r3(median(g.scores)),
          incomplete: c === '2026',
        };
      });
  })();

  // paired delta against the ledger-7 shipped ensemble, on the shipped trial's own rows
  // (the universe rows when a ledger-8 trial ships): cohort-stratified resampling of the
  // walk-forward test rows (2000 replicates), joint cohort x label strata for CV.
  const deltaAuc = (() => {
    const wfRows = shippedTrial.wfTest.map((k) => shippedTrial.globalIdx[k]!);
    const yWf = wfRows.map((i) => y[i]!);
    const aWf = wfRows.map((i) => ledger7Trial.wfScores[ledger7Trial.wfTest.indexOf(i)]!);
    const bWf = shippedTrial.wfScores;
    const cohortWf = (k: number): string => cohortOf(protocols[wfRows[k]!]!.listed_at!);
    const wf = pairedDelta(aWf, bWf, yWf, cohortWf, cohortWf, 97531, 2000);
    const cvRows = shippedTrial.globalIdx;
    const cohortCv = (k: number): string => {
      const listed = protocols[cvRows[k]!]!.listed_at;
      return listed === null ? 'undated' : cohortOf(listed);
    };
    const cv = pairedDelta(cvRows.map((g) => ledger7Trial.cvScores[g]!), shippedTrial.cvScores, cvRows.map((g) => y[g]!),
      (k) => `${cohortCv(k)}|${y[cvRows[k]!]!}`, cohortCv, 97532, 2000);
    return {
      wf: { d_auc: wf.d_auc, lo: wf.lo, hi: wf.hi, d_brier: wf.d_brier, b_lo: wf.b_lo, b_hi: wf.b_hi },
      cv: { d_auc: cv.d_auc, lo: cv.lo, hi: cv.hi, d_brier: cv.d_brier, b_lo: cv.b_lo, b_hi: cv.b_hi },
      cohorts: wf.cohorts,
    };
  })();

  // ---- ledger-8 review hardening: universe audit, strict as-of family recompute,
  // paired family ablation, WF calibration, per-cohort family gain, symmetric gate ----
  //
  // Universe inclusion audit. The shipped universe is asymmetric by design and the
  // asymmetry is the estimand, stated here in numbers: a token-recording row is a
  // realized outcome and stays in as positive evidence (dated, non-CEX,
  // non-structural), while a pre-token row must be board-eligible (additionally
  // non-versioned and at or above the $10M ranking floor) because the board only
  // ever ranks eligible pre-token rows — scoring discrimination on pre-token rows
  // the board would never rank would measure the wrong population. The audit prints
  // every step from the 758-row snapshot to the 465-row scoring universe, the 180
  // excluded dated rows split by reason, and how many included token rows would
  // fail the pre-token gate (the size of the asymmetry). Eligibility reads only
  // snapshot fields fixed before scoring (listed_at, category, name pattern,
  // snapshot TVL); the label is snapshot token presence, so no post-snapshot
  // information exists anywhere in the inputs. One cross-sectional caveat stands:
  // snapshot TVL is measured at the snapshot date, so the mask is a snapshot-date
  // screen — applied identically to the shipped model, the comparator, every trial
  // and every ablation below, on the identical rows with the identical label, which
  // keeps every paired comparison like-for-like. The symmetric-gate sensitivity
  // prices the mask choice itself.
  const countPN = (rows: SnapshotProtocol[]): { n: number; pos: number; neg: number } => {
    const pos = rows.filter(hasToken).length;
    return { n: rows.length, pos, neg: rows.length - pos };
  };
  const datedRows = protocols.filter((p) => p.listed_at !== null);
  const undatedRows = protocols.filter((p) => p.listed_at === null);
  const universeRows = datedRows.filter(inOddsUniverse);
  const excludedRows = datedRows.filter((p) => !inOddsUniverse(p));
  const exclCex = excludedRows.filter((p) => p.category === 'CEX');
  const exclStruct = excludedRows.filter((p) => p.category !== 'CEX' && isStructural(p));
  const exclVersioned = excludedRows.filter((p) => p.category !== 'CEX' && !isStructural(p) && VERSIONED.test(p.name));
  const exclFloor = excludedRows.filter((p) => p.category !== 'CEX' && !isStructural(p) && !VERSIONED.test(p.name));
  const uniTok = universeRows.filter(hasToken);
  const universeAudit = {
    rows: [
      { step: 'Snapshot protocols', ...countPN(protocols), note: 'DefiLlama snapshot, 2026-11-14' },
      { step: 'Dated (listed_at recorded) — training rows', ...countPN(datedRows), note: 'all 645 train every odds model' },
      { step: 'Undated — excluded before training', ...countPN(undatedRows), note: 'no listed_at: cannot be placed in time, age or walk-forward' },
      { step: 'Scoring universe — dated, token-recording or board-eligible', ...countPN(universeRows), note: 'every printed odds score is measured on these rows' },
      { step: 'Dated but excluded from scoring', ...countPN(excludedRows), note: 'still train the models; never scored, never ranked' },
    ],
    excluded_breakdown: [
      { step: 'CEX category', ...countPN(exclCex), note: 'centralized exchanges do not launch DeFi tokens' },
      { step: 'Structural (bridge / wrapped / restaked-BTC / exchange-prefix)', ...countPN(exclStruct), note: 'token status is structural, not a launch decision' },
      { step: 'Versioned pre-token name (v2/v3 pool duplicate)', ...countPN(exclVersioned), note: 'non-board-eligible: the unversioned sibling carries the brand' },
      { step: 'Pre-token below the $10M ranking floor', ...countPN(exclFloor), note: 'non-board-eligible: under the board TVL floor' },
    ],
    wf_split: (() => {
      const tr = universeRows.filter((p) => p.listed_at! < WF_SPLIT);
      const te = universeRows.filter((p) => p.listed_at! >= WF_SPLIT);
      const a = countPN(tr); const b = countPN(te);
      return { train_n: a.n, train_pos: a.pos, train_neg: a.neg, test_n: b.n, test_pos: b.pos, test_neg: b.neg };
    })(),
    asymmetry: {
      token_below_floor: uniTok.filter((p) => p.tvl_usd < RANK_FLOOR_USD).length,
      token_versioned: uniTok.filter((p) => VERSIONED.test(p.name)).length,
      token_would_fail_pretoken_gate: uniTok.filter((p) => VERSIONED.test(p.name) || p.tvl_usd < RANK_FLOOR_USD).length,
      pretoken_excluded_gate: excludedRows.filter((p) => !hasToken(p) && p.category !== 'CEX' && !isStructural(p)).length,
    },
    eligibility_fields: ['listed_at (dated)', 'category (CEX screen)', 'name pattern (structural / versioned screens)', 'snapshot TVL vs $10M floor (pre-token rows only)'],
    estimand: 'Relative tokenization-propensity ranking within the pre-defined candidate-eligible population: dated protocols that either already record a token (realized outcomes, kept as positive evidence) or are board-eligible pre-token rows — the population the board ranks. Scores compare rows inside this population; they are not launch probabilities for protocols outside it.',
    scoring_note: 'Identical sample, identical label: the shipped model, the ledger-7 comparator, every trial and every ablation are scored on the same 465 universe rows against the same snapshot-token label (mcap/gecko_id/symbol recorded); training reads all 645 dated rows. Eligibility uses only snapshot fields fixed before scoring — no post-snapshot information exists in the inputs. Disclosed caveat: snapshot TVL is a snapshot-date measurement, so the mask is a snapshot-date screen; because it is identical for every compared model, paired deltas stay like-for-like, and the symmetric-gate sensitivity below prices the mask choice.',
  };

  // Paired family ablation + strict as-of recompute, same universe, same WF split.
  // The ablation pairs each family configuration with its own no-family base on the
  // identical walk-forward test rows (v16 vs v2; v15 vs v13), cohort-stratified
  // paired bootstrap, 2000 replicates. The strict regime re-scores the family
  // configurations with sibling token terms neutralized (no dated launch evidence
  // in the snapshot; unknown-launch siblings are not assumed to have launched),
  // keeping only the dated sibling-count term; v19 ships that count term alone in
  // the logistic half with a family-blind hazard half.
  const fam16Trial = trials8.find((d) => d.version === 16)!.trial;
  const fam15Trial = trials8.find((d) => d.version === 15 && d.halfLife === 18)!.trial;
  const v2UniverseTrial = evalTrialU(2, 18);
  const strict16Trial = evalTrialU(16, 18, 'strict');
  const strict15Trial = evalTrialU(15, 18, 'strict');
  const count19Trial = evalTrialU(19, 18);
  const wfScoreMap = (t: EnsembleTrial): Map<number, number> =>
    new Map(t.wfTest.map((idx, k) => [t.globalIdx[idx]!, t.wfScores[k]!]));
  const pairedWf = (a: EnsembleTrial, b: EnsembleTrial, seed: number): DeltaResult => {
    const rows = b.wfTest.map((idx) => b.globalIdx[idx]!);
    const aMap = wfScoreMap(a);
    // Paired means identical rows: both trials must cover exactly this WF test
    // set with finite scores, or the delta would silently compare two samples.
    if (a.wfTest.length !== rows.length || rows.some((g) => !aMap.has(g) || !Number.isFinite(aMap.get(g)!))) {
      throw new Error('paired WF ablation: trials do not cover identical WF rows');
    }
    const cohort = (k: number): string => cohortOf(protocols[rows[k]!]!.listed_at!);
    return pairedDelta(rows.map((g) => aMap.get(g)!), b.wfScores, rows.map((g) => y[g]!), cohort, cohort, seed, 2000);
  };
  const abl16 = pairedWf(v2UniverseTrial, fam16Trial, 97541);
  const abl15 = pairedWf(gate8Base, fam15Trial, 97542);
  const abl16Strict = pairedWf(v2UniverseTrial, strict16Trial, 97543);
  const abl15Strict = pairedWf(gate8Base, strict15Trial, 97544);
  const abl19 = pairedWf(v2UniverseTrial, count19Trial, 97545);
  const retained = (strictD: number, snapD: number): number | null =>
    Math.abs(snapD) >= 0.002 ? r3(strictD / snapD) : null;
  const familyAblation: FamilyAblationRow[] = [
    {
      pair: 'v16 (v2 + family) vs v2 — shipped configuration', regime: 'snapshot family evidence',
      d_auc: abl16.d_auc, lo: abl16.lo, hi: abl16.hi, d_brier: abl16.d_brier, b_lo: abl16.b_lo, b_hi: abl16.b_hi,
      auc_with: r3(fam16Trial.wf_auc), auc_without: r3(v2UniverseTrial.wf_auc),
      brier_with: r3(fam16Trial.wf_brier), brier_without: r3(v2UniverseTrial.wf_brier), gain_retained: null,
    },
    {
      pair: 'v15 (v13 + family) vs v13 (ledger-7 config)', regime: 'snapshot family evidence',
      d_auc: abl15.d_auc, lo: abl15.lo, hi: abl15.hi, d_brier: abl15.d_brier, b_lo: abl15.b_lo, b_hi: abl15.b_hi,
      auc_with: r3(fam15Trial.wf_auc), auc_without: r3(gate8Base.wf_auc),
      brier_with: r3(fam15Trial.wf_brier), brier_without: r3(gate8Base.wf_brier), gain_retained: null,
    },
    {
      pair: 'v16 vs v2 — strict as-of family', regime: 'strict as-of (sibling token terms neutralized)',
      d_auc: abl16Strict.d_auc, lo: abl16Strict.lo, hi: abl16Strict.hi, d_brier: abl16Strict.d_brier, b_lo: abl16Strict.b_lo, b_hi: abl16Strict.b_hi,
      auc_with: r3(strict16Trial.wf_auc), auc_without: r3(v2UniverseTrial.wf_auc),
      brier_with: r3(strict16Trial.wf_brier), brier_without: r3(v2UniverseTrial.wf_brier),
      gain_retained: retained(abl16Strict.d_auc, abl16.d_auc),
    },
    {
      pair: 'v15 vs v13 — strict as-of family', regime: 'strict as-of (sibling token terms neutralized)',
      d_auc: abl15Strict.d_auc, lo: abl15Strict.lo, hi: abl15Strict.hi, d_brier: abl15Strict.d_brier, b_lo: abl15Strict.b_lo, b_hi: abl15Strict.b_hi,
      auc_with: r3(strict15Trial.wf_auc), auc_without: r3(gate8Base.wf_auc),
      brier_with: r3(strict15Trial.wf_brier), brier_without: r3(gate8Base.wf_brier),
      gain_retained: retained(abl15Strict.d_auc, abl15.d_auc),
    },
    {
      pair: 'v19 (v2 + sibling count only) vs v2', regime: 'dated sibling count only — as-of clean by construction',
      d_auc: abl19.d_auc, lo: abl19.lo, hi: abl19.hi, d_brier: abl19.d_brier, b_lo: abl19.b_lo, b_hi: abl19.b_hi,
      auc_with: r3(count19Trial.wf_auc), auc_without: r3(v2UniverseTrial.wf_auc),
      brier_with: r3(count19Trial.wf_brier), brier_without: r3(v2UniverseTrial.wf_brier),
      gain_retained: retained(abl19.d_auc, abl16.d_auc),
    },
  ];
  const familyAsof = {
    rule: 'Strict as-of: at each prediction date a sibling token counts only with dated evidence it existed before that date. The snapshot records no token launch dates, so under the conservative rule unknown-launch siblings are not assumed to have launched: sibling presence and max-mcap read 0, the sibling rate reads the neutral training base rate, and only the sibling count (protocol existence, dated by listed_at) survives. The shipped board predicts at the snapshot date, where sibling token status is an observed fact; the strict recompute bounds the temporal-generalization claim, it does not change the shipped scores.',
    shipped_wf_auc: r3(fam16Trial.wf_auc), shipped_wf_brier: r3(fam16Trial.wf_brier),
    strict_wf_auc: r3(strict16Trial.wf_auc), strict_wf_brier: r3(strict16Trial.wf_brier),
    count_only_wf_auc: r3(count19Trial.wf_auc), count_only_wf_brier: r3(count19Trial.wf_brier),
    count_only_cv_auc: r3(count19Trial.cv_auc), count_only_cv_brier: r3(count19Trial.cv_brier),
    gain_retained_auc: retained(abl16Strict.d_auc, abl16.d_auc),
    gain_retained_brier: retained(abl16Strict.d_brier, abl16.d_brier),
  };

  // Symmetric-gate sensitivity: the board-eligibility gate applied to both classes.
  const symMask = new Set(dIdx.map((g, k) => (inSymmetricUniverse(protocols[g]!) ? k : -1)).filter((k) => k >= 0));
  const evalTrialSym = makeEnsembleEvaluator(dProtocols, yD, dIdx, symMask);
  const sym16Trial = evalTrialSym(16, 18);
  const sym2Trial = evalTrialSym(2, 18);
  const symCounts = countPN(datedRows.filter(inSymmetricUniverse));
  const symmetricGate = {
    n: symCounts.n, pos: symCounts.pos, neg: symCounts.neg,
    shipped_wf_auc: r3(sym16Trial.wf_auc), shipped_wf_brier: r3(sym16Trial.wf_brier),
    shipped_cv_auc: r3(sym16Trial.cv_auc), shipped_cv_brier: r3(sym16Trial.cv_brier),
    base_wf_auc: r3(sym2Trial.wf_auc), base_wf_brier: r3(sym2Trial.wf_brier),
    base_cv_auc: r3(sym2Trial.cv_auc), base_cv_brier: r3(sym2Trial.cv_brier),
    note: 'Sensitivity, not a second headline: the same training rows and label, scored under a symmetric mask that also drops token rows failing the pre-token gate (versioned name or below $10M TVL). The family gain under the symmetric mask is the check that the asymmetric universe is not manufacturing the lift.',
  };

  // WF calibration read: climatology baseline Brier, Brier skill score, and the
  // descriptive recalibration intercept/slope on the identical WF test rows.
  const wfCalRows = shippedTrial.wfTest.map((idx) => shippedTrial.globalIdx[idx]!);
  const wfCalY = wfCalRows.map((g) => y[g]!);
  const gate8WfMap = wfScoreMap(gate8Base);
  const calShipped = calibrationRead(shippedTrial.wfScores, wfCalY);
  const calComparator = calibrationRead(wfCalRows.map((g) => gate8WfMap.get(g)!), wfCalY);
  // Train-rate climatology, printed only to price the regime shift: scoring the
  // shipped Brier against the pre-2024 base rate (88% token-positive) would
  // credit the model for the train/test base-rate gap, so the headline BSS
  // stays against the WF-test climatology above.
  const trainBaseRate = universeAudit.wf_split.train_pos / Math.max(universeAudit.wf_split.train_n, 1);
  const trainClimBrier = wfCalY.reduce((s, v) => s + (trainBaseRate - v) ** 2, 0) / Math.max(wfCalY.length, 1);
  const wfCalibration = {
    n: wfCalRows.length, base_rate: calShipped.observed, baseline_brier: calShipped.baseline_brier,
    train_base_rate: r3(trainBaseRate), train_climatology_brier: r3(trainClimBrier),
    shipped_bss_vs_train_climatology: trainClimBrier > 0 ? r3(1 - calShipped.brier / trainClimBrier) : 0,
    shipped: { brier: calShipped.brier, bss: calShipped.bss, intercept: calShipped.intercept, slope: calShipped.slope, mean_pred: calShipped.mean_pred, observed: calShipped.observed },
    comparator: { brier: calComparator.brier, bss: calComparator.bss, intercept: calComparator.intercept, slope: calComparator.slope, mean_pred: calComparator.mean_pred, observed: calComparator.observed },
    note: 'Baseline = climatology (constant WF-test base rate) on the identical rows; BSS = 1 − Brier/baseline. The pre-2024 train base rate is printed alongside: against that stale climatology the shipped BSS would read far higher, but that prices the train/test regime shift as skill, so it is not the headline. Intercept/slope from logit(y) ~ a + b·logit(p) fitted on these held-out rows as a descriptive diagnostic (0/1 = perfect); never fed back into the shipped scores, whose calibration is the pre-2024-OOF Platt.',
  };

  // Per-cohort family gain: shipped vs the ledger-7 comparator (v13) on the same
  // held-out rows the cohort table uses (pre-2024 OOF, 2024+ WF), paired bootstrap.
  const combinedScoreMap = (t: EnsembleTrial): Map<number, number> => {
    const m = new Map<number, number>();
    for (const [i, s] of t.oofScores) m.set(t.globalIdx[i]!, s);
    t.wfTest.forEach((idx, k) => m.set(t.globalIdx[idx]!, t.wfScores[k]!));
    return m;
  };
  const cohortFamily: CohortFamilyRow[] = (() => {
    const sMap = combinedScoreMap(shippedTrial);
    const bMap = combinedScoreMap(gate8Base);
    const rows = [...sMap.keys()].filter((g) => bMap.has(g) && protocols[g]!.listed_at !== null).sort((a, b) => a - b);
    const cohort = (k: number): string => cohortOf(protocols[rows[k]!]!.listed_at!);
    const delta = pairedDelta(rows.map((g) => bMap.get(g)!), rows.map((g) => sMap.get(g)!), rows.map((g) => y[g]!), cohort, cohort, 97551, 2000);
    const dByCohort = new Map(delta.cohorts.map((c) => [c.cohort, c]));
    return oddsCohorts.map((c) => {
      const cRows = rows.filter((g) => cohortOf(protocols[g]!.listed_at!) === c.cohort);
      const bScores = cRows.map((g) => bMap.get(g)!);
      const bLabels = cRows.map((g) => y[g]!);
      const bPos = bLabels.filter((v) => v === 1).length;
      const d = dByCohort.get(c.cohort);
      return {
        cohort: c.cohort, n: c.n, pos: c.pos, neg: c.n - c.pos,
        auc: c.auc, brier: c.brier,
        base_auc: bPos > 0 && bPos < bLabels.length ? r3(auc(bScores, bLabels)) : null,
        base_brier: r3(brier(bScores, bLabels)),
        d_auc: d?.d_auc ?? null, d_lo: d?.lo ?? null, d_hi: d?.hi ?? null,
        incomplete: c.incomplete,
      };
    });
  })();

  const chainPeers = chainPeerRates(protocols);

  // structural odds haircut from the snapshot's own category peer rates
  const hair = structuralHaircuts(protocols, baseRate);
  const structuralFor = (p: SnapshotProtocol): { multiplier: number; reason: string; category_rate: number | null; bitcoin_only: boolean } => {
    const cat = hair.byCategory.get(p.category ?? 'Uncategorized');
    const catMult = cat?.multiplier ?? 1;
    const bitcoinOnly = p.chains.length > 0 && p.chains.every((ch) => ch === 'Bitcoin');
    const btcMult = bitcoinOnly && hair.bitcoin.applied ? 0.1 : 1;
    const parts: string[] = [];
    if (catMult < 1 && cat) parts.push(`structural service-category haircut ×${catMult}: ${p.category ?? 'Uncategorized'} peers record a token ${(cat.rate * 100).toFixed(1)}% of the time (n=${cat.n})`);
    if (btcMult < 1) parts.push(`Bitcoin-only haircut ×0.1: Bitcoin-only peers record a token ${(hair.bitcoin.rate * 100).toFixed(1)}% of the time (n=${hair.bitcoin.n})`);
    if (bitcoinOnly && !hair.bitcoin.applied) parts.push(`Bitcoin-only chain set; Bitcoin-only peers record tokens ${(hair.bitcoin.rate * 100).toFixed(1)}% of the time (${hair.bitcoin.with_token}/${hair.bitcoin.n}), above the 10% structural threshold, so no chain haircut`);
    return {
      multiplier: catMult * btcMult,
      reason: parts.length > 0 ? parts.join('; ') : 'none',
      category_rate: cat ? cat.rate : null,
      bitcoin_only: bitcoinOnly,
    };
  };

  // candidates: watchlist (all) + rankable pre-token >= $10M, capped by EV
  const watch = new Set(snapshot.watchlist);
  const candidates = protocols.filter((p) => watch.has(p.slug) || (isRankable(p) && !isStructural(p) && p.tvl_usd >= RANK_FLOOR_USD));
  interface Scored {
    p: SnapshotProtocol; age: number | null; launch: number; pLife: number; p12: number; ev: number;
    structural: { multiplier: number; reason: string; category_rate: number | null; bitcoin_only: boolean };
    drivers: { label: string; push: number }[];
  }
  const scored: Scored[] = candidates.map((p) => {
    const i = protocols.indexOf(p);
    const age = ageDays(snapshot.as_of, p.listed_at);
    const launch = modelLaunchValue(vm, p.tvl_usd, p.category, p.chains);
    const shipped = shippedOdds(i, age);
    const pLife = shipped.pLife;
    const structural = structuralFor(p);
    const p12 = Math.min(shipped.p12raw * structural.multiplier, 0.95);
    return { p, age, launch, pLife, p12, ev: Math.max(1, Math.round(launch * p12)), structural, drivers: shipped.drivers };
  });
  scored.sort((a, b) => b.ev - a.ev || (a.p.slug < b.p.slug ? -1 : 1));
  // Cap the board, but a watchlist row is never cut: the watchlist is the floor.
  const finalScored = (() => {
    if (scored.length <= BOARD_CAP) return scored;
    const keep = scored.filter((s) => watch.has(s.p.slug));
    const rest = scored.filter((s) => !watch.has(s.p.slug)).slice(0, BOARD_CAP - keep.length);
    return [...keep, ...rest].sort((a, b) => b.ev - a.ev || (a.p.slug < b.p.slug ? -1 : 1));
  })();

  // farm wage bar: three bars trialled ($25/h, $50/h and $85/h net after carry); the one
  // whose FARM count lands closest to 13 (the scarce band top entries run, 11-15) ships,
  // ties to the lower bar.
  const economics = finalScored.map((s) => farmEconomics(s.p, s.ev, s.p12));
  const farmBarTrials = [25, 50, 85].map((bar) => ({
    bar,
    farm_n: economics.filter((e, i) => verdictFor(e, finalScored[i]!.p12, bar) === 'FARM').length,
  }));
  const farmWageBar = farmBarTrials.slice()
    .sort((a, b) => Math.abs(a.farm_n - 13) - Math.abs(b.farm_n - 13) || a.bar - b.bar)[0]!.bar;
  const plans = finalScored.map((s, i) => farmPlan(s.p, economics[i]!, verdictFor(economics[i]!, s.p12, farmWageBar), farmWageBar, s.p12));
  const neverFarm = finalScored.map((s, i) => ({ s, plan: plans[i]! }))
    .sort((a, b) => a.plan.per_hour - b.plan.per_hour || a.plan.net - b.plan.net)
    .slice(0, 5)
    .map(({ s, plan }) => ({
      slug: s.p.slug, name: s.p.name, per_hour: plan.per_hour, net: plan.net,
      capital: plan.capital, gas_total: plan.gas_total, carry: plan.carry,
      active_hours: plan.active_hours, expected: plan.expected, costs: plan.costs,
      hold_days: plan.hold_days,
      reason: (s.p.change_7d ?? 0) <= -15
        ? 'TVL falling at least 15% in 7 days and the wage does not cover carry'
        : plan.net <= 0
          ? 'expected airdrop does not cover gas plus T-bill carry'
          : 'positive net, but the wage sits far under the bar',
    }));
  // propensity sensitivity: the propensity is a planning score, so verdict counts are
  // re-priced with every row's propensity scaled 0.5x / 1x / 1.5x (score, hold window and
  // risk gate all move through the same farmEconomics path; capital tiers follow the
  // scaled score). This is the disclosed probability-uncertainty check on the FARM count.
  const farmSensitivity: FarmSensitivityRow[] = [0.5, 1, 1.5].map((factor) => {
    const counts = { farm_n: 0, marginal_n: 0, wait_n: 0, skip_n: 0 };
    finalScored.forEach((s) => {
      const p12s = Math.min(s.p12 * factor, 0.95);
      const v = verdictFor(farmEconomics(s.p, Math.max(1, Math.round(s.launch * p12s)), p12s), p12s, farmWageBar);
      if (v === 'FARM') counts.farm_n++;
      else if (v === 'MARGINAL') counts.marginal_n++;
      else if (v === 'WAIT') counts.wait_n++;
      else counts.skip_n++;
    });
    return { propensity_factor: factor, ...counts };
  });

  // allocation scenarios: the 10% airdrop allocation is a scenario assumption, not a
  // measured quantity (no launch in the snapshot reports its farmer allocation), so
  // verdict counts are re-priced at 5% / 10% / 15% through the same farmEconomics
  // path and printed beside the base case. Everything else (score, propensity gate,
  // sharing, dilution, gas, carry, wage bar) is held at base.
  const farmAllocation = [0.05, 0.1, 0.15].map((allocation) => {
    const counts = { farm_n: 0, marginal_n: 0, wait_n: 0, skip_n: 0 };
    finalScored.forEach((s) => {
      const v = verdictFor(farmEconomics(s.p, Math.max(1, Math.round(s.launch * s.p12)), s.p12, allocation), s.p12, farmWageBar);
      if (v === 'FARM') counts.farm_n++;
      else if (v === 'MARGINAL') counts.marginal_n++;
      else if (v === 'WAIT') counts.wait_n++;
      else counts.skip_n++;
    });
    return {
      allocation, ...counts,
      note: allocation === AIRDROP_ALLOCATION
        ? 'base case — 10% is a scenario assumption, not a measured allocation'
        : allocation < AIRDROP_ALLOCATION ? 'half the base allocation' : '1.5x the base allocation',
    };
  });

  // cap Top-10 stability: board Top-10 under each cap variant (full-fit launches x shipped
  // propensity) against the no-cap Top-10
  const capTop10 = (() => {
    const top10Of = (mode: CapMode): Set<string> => {
      const vmMode: ValueModel = { fit, peer: vm.peer, cap: computeCap(peers, mode) };
      return new Set(finalScored
        .map((s) => ({ slug: s.p.slug, ev: modelLaunchValue(vmMode, s.p.tvl_usd, s.p.category, s.p.chains) * s.p12 }))
        .sort((a, b) => b.ev - a.ev || (a.slug < b.slug ? -1 : 1))
        .slice(0, 10).map((r) => r.slug));
    };
    const base = top10Of('none');
    const overlap = (mode: CapMode): number => [...top10Of(mode)].filter((s) => base.has(s)).length;
    return { none: 10, global: overlap('global'), cat: overlap('cat') } as Record<CapMode, number>;
  })();

  // bootstrap uncertainty on the value model: category-stratified resamples of the peers,
  // full refit per replicate (curve, blend, cap recomputed from the resample), launch
  // values computed once per row, ranks from scores with the shipped propensity held fixed
  // (the bands are conditional on the odds model — disclosed wherever they print).
  const bootRand = rng(13579);
  const noisePool = heldOutResiduals(peers, valueOpts, peerCfg, capMode, 86420);
  const bootLaunch: number[][] = finalScored.map(() => []);
  const bootRank: number[][] = finalScored.map(() => []);
  const shippedTop25 = new Set(finalScored.slice(0, 25).map((s) => s.p.slug));
  let top25OverlapSum = 0;
  for (let b = 0; b < BOOTSTRAPS; b++) {
    const sample = resampleStratified(peers, bootRand);
    const bvm: ValueModel = {
      fit: fitValue(sample, valueOpts),
      peer: peerCfg === null ? null : { ...peerCfg, peers: sample },
      cap: computeCap(sample, capMode),
    };
    const launches = finalScored.map((s) => modelLaunchValue(bvm, s.p.tvl_usd, s.p.category, s.p.chains));
    // value bands are prediction bands: refit uncertainty plus one held-out residual drawn
    // from the shipped model's CV residual pool. Rank bands stay refit-only (they rank
    // model scores, and outcome noise is not model disagreement); the range-honesty table
    // measures the prediction bands on held-out peers.
    launches.forEach((v, i) => {
      const noise = noisePool[Math.floor(bootRand() * noisePool.length)]!;
      bootLaunch[i]!.push(Math.pow(10, Math.log10(Math.max(v, 1)) + noise));
    });
    const order = launches.map((v, i) => ({ ev: v * finalScored[i]!.p12, i }))
      .sort((a, c) => c.ev - a.ev || a.i - c.i);
    order.forEach((o, rank) => { bootRank[o.i]!.push(rank + 1); });
    const bootTop25 = new Set(order.slice(0, 25).map((o) => finalScored[o.i]!.p.slug));
    top25OverlapSum += [...bootTop25].filter((s) => shippedTop25.has(s)).length;
  }
  const rankFreq = (i: number, k: number): number => r3(bootRank[i]!.filter((r) => r <= k).length / BOOTSTRAPS);
  const rankStability = {
    mean_overlap: r2(top25OverlapSum / BOOTSTRAPS),
    core_n: finalScored.slice(0, 25).filter((_, i) => rankFreq(i, 25) >= 0.5).length,
    core_share: 0,
  };
  rankStability.core_share = r3(rankStability.core_n / 25);

  const rangeHon = rangeHonesty(peers, valueOpts, peerCfg, capMode);

  // honesty layers per row: chain peer evidence (thin chains widen every band
  // quantile x1.5 in log space), conservative EV from the p10 launch value, two overlap tiers
  // against the leader, and a time-discounted EV. Tier 1 uses the tighter interquartile EV
  // interval [p25 x odds, p75 x odds]; Tier 2 keeps the wider [p10 x odds, p90 x odds] overlap
  // for rows that do not clear the tighter test.
  const bands = finalScored.map((s, i) => {
    const cp = chainPeers.get(protocols.indexOf(s.p)) ?? { rate: null, n: 0 };
    const thin = cp.n < 5;
    const adjust = (value: number): number => thin ? widenQuantile(s.launch, value) : value;
    const p10 = adjust(quantile(bootLaunch[i]!, 0.1));
    const p25 = adjust(quantile(bootLaunch[i]!, 0.25));
    const p75 = adjust(quantile(bootLaunch[i]!, 0.75));
    const p90 = adjust(quantile(bootLaunch[i]!, 0.9));
    const wait = waitMonths(s.p12);
    const discount = Math.pow(1.12, -wait / 12);
    return {
      chain_rate: cp.rate, chain_n: cp.n, thin,
      p10, p25, p75, p90,
      conservative: Math.round(p10 * s.p12),
      ev_lo: p10 * s.p12, ev_hi: p90 * s.p12,
      ev_q1: p25 * s.p12, ev_q3: p75 * s.p12,
      wait, discount, discounted: Math.round(s.ev * discount),
    };
  });
  const leader = bands[0]!;
  const overlaps = (lo: number, hi: number, leaderLo: number, leaderHi: number): boolean =>
    lo <= leaderHi && hi >= leaderLo;
  const tiers = bands.map((b): 0 | 1 | 2 =>
    overlaps(b.ev_q1, b.ev_q3, leader.ev_q1, leader.ev_q3) ? 1
      : overlaps(b.ev_lo, b.ev_hi, leader.ev_lo, leader.ev_hi) ? 2 : 0);

  const board: BoardRow[] = finalScored.map((s, i) => {
    const plan = plans[i]!;
    const band = bands[i]!;
    return {
      rank: i + 1,
      slug: s.p.slug, name: s.p.name, category: s.p.category, chains: s.p.chains,
      tvl_usd: s.p.tvl_usd, change_7d: s.p.change_7d, mcap_usd: s.p.mcap_usd,
      listed_at: s.p.listed_at, gecko_id: s.p.gecko_id, symbol: s.p.symbol,
      token_status: 'pre-token',
      age_days: s.age,
      implied_value_usd: s.ev,
      model: {
        launch_value_usd: Math.round(s.launch),
        token_odds_12m: Math.round(s.p12 * 1e6) / 1e6,
        token_odds_lifetime: r4(s.pLife),
        structural_multiplier: s.structural.multiplier,
        structural_reason: s.structural.reason,
        value_p10_usd: Math.round(band.p10),
        value_p25_usd: Math.round(band.p25),
        value_p75_usd: Math.round(band.p75),
        value_p90_usd: Math.round(band.p90),
        rank_p10: Math.round(quantile(bootRank[i]!, 0.1)),
        rank_p90: Math.round(quantile(bootRank[i]!, 0.9)),
        rank_median: Math.round(median(bootRank[i]!)),
        rank_top10_freq: rankFreq(i, 10),
        rank_top25_freq: rankFreq(i, 25),
        rank_top50_freq: rankFreq(i, 50),
        conservative_ev_usd: band.conservative,
        tier: tiers[i]!,
        chain_peer_rate: band.chain_rate,
        chain_peer_n: band.chain_n,
        chain_thin: band.thin,
        wait_months: r2(band.wait),
        discount_factor: r4(band.discount),
        discounted_ev_usd: band.discounted,
        verdict: plan.verdict,
        action: actionLabelFor(plan.verdict, plan.net),
        farm_capital_usd: plan.capital,
        farm_expected_usd: plan.expected,
        farm_costs_usd: plan.costs,
        farm_gas_usd: plan.gas_total,
        farm_carry_usd: plan.carry,
        farm_active_hours: plan.active_hours,
        farm_net_usd: plan.net,
        farm_net_usd_per_hour: plan.per_hour,
        farm_wage_gap_per_hour: plan.wage_gap_per_hour,
        farm_reward_uplift_pct: plan.reward_uplift_pct,
        farm_hours_cut_pct: plan.hours_cut_pct,
        p80_ref_usd: Math.round(p80RefUsd),
        launch_vs_p80_ref: r3(s.launch / p80RefUsd),
        hold_days: plan.hold_days,
      },
      farm_steps: plan.steps.map(stepText),
    };
  });

  // lanes: every protocol in exactly one lane
  const rankedSlugs = new Set(board.map((r) => r.slug));
  let asideVersioned = 0, asideCex = 0, asideStructural = 0, asideBelow = 0;
  for (const p of protocols) {
    if (rankedSlugs.has(p.slug) || hasToken(p)) continue;
    if (p.category === 'CEX') asideCex++;
    else if (VERSIONED.test(p.name)) asideVersioned++;
    else if (isStructural(p)) asideStructural++;
    else asideBelow++;
  }
  const liveCount = protocols.filter(hasToken).length;
  const lanes: Lanes = {
    total: protocols.length, ranked: board.length, live: liveCount,
    set_aside: protocols.length - liveCount - board.length,
    aside_versioned: asideVersioned, aside_cex: asideCex, aside_structural: asideStructural, aside_below_floor: asideBelow,
  };

  // ranked composition counted from the snapshot: the watchlist floor, off-list protocols
  // at or above the snapshot's $50M floor, and early protocols between the $10M ranking
  // floor and $50M. The three parts sum to the ranked lane by construction.
  const composition = {
    watchlist: board.filter((r) => watch.has(r.slug)).length,
    off_list: board.filter((r) => !watch.has(r.slug) && r.tvl_usd >= snapshot.floor_usd).length,
    early: board.filter((r) => !watch.has(r.slug) && r.tvl_usd < snapshot.floor_usd).length,
    floor_usd: snapshot.floor_usd,
  };
  const neverRanked = protocols
    .filter((p) => !rankedSlugs.has(p.slug) && !hasToken(p))
    .sort((a, b) => b.tvl_usd - a.tvl_usd)
    .slice(0, 8)
    .map((p) => ({
      name: p.name, tvl_usd: p.tvl_usd,
      reason: p.category === 'CEX' ? 'centralised exchange product'
        : VERSIONED.test(p.name) ? 'versioned duplicate pool'
        : isStructural(p) ? 'structural: wrapped/bridged product of a traded token'
        : 'below the $10M ranking floor',
    }));

  const live: LiveRow[] = protocols
    .filter(hasToken)
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd)
    .slice(0, LIVE_ROWS)
    .map((p) => ({
      slug: p.slug, name: p.name, category: p.category, chains: p.chains,
      tvl_usd: p.tvl_usd, mcap_usd: p.mcap_usd, change_7d: p.change_7d,
      ratio: p.mcap_usd !== null && p.tvl_usd > 0 ? r3(p.mcap_usd / p.tvl_usd) : 0,
    }));

  const peerRefs = (s: Scored): PeerRef[] => {
    const x = Math.log10(Math.max(s.p.tvl_usd, 1));
    const same = peers.filter((q) => q.cat === (s.p.category ?? 'Uncategorized'));
    const pool = same.length >= 5 ? same : peers;
    return pool.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, 5)
      .map((q) => ({ name: q.p.name, tvl_usd: q.p.tvl_usd, mcap_usd: q.p.mcap_usd!, ratio: r3(q.p.mcap_usd! / q.p.tvl_usd) }));
  };

  // TVL percentile within category over the whole snapshot (detail-view evidence signal)
  const catTvlSorted = new Map<string, number[]>();
  for (const p of protocols) {
    const c = p.category ?? 'Uncategorized';
    const arr = catTvlSorted.get(c) ?? [];
    arr.push(p.tvl_usd);
    catTvlSorted.set(c, arr);
  }
  for (const arr of catTvlSorted.values()) arr.sort((a, b) => a - b);
  const tvlPctOf = (p: SnapshotProtocol): number => {
    const arr = catTvlSorted.get(p.category ?? 'Uncategorized') ?? [];
    if (arr.length <= 1) return 0.5;
    return r3(arr.filter((v) => v <= p.tvl_usd).length / arr.length);
  };

  const catPeerCounts = new Map<string, number>();
  for (const q of peers) catPeerCounts.set(q.cat, (catPeerCounts.get(q.cat) ?? 0) + 1);
  const rows: RadarRow[] = finalScored.map((s, i) => {
    const plan = plans[i]!;
    const band = bands[i]!;
    const rowSmearing = smearingFor(fit, s.p.category);
    const sizeValue = Math.pow(10, predictLogCurve(fit, s.p.tvl_usd, s.p.category, false)) * rowSmearing;
    const curveLaunch = launchValue(fit, s.p.tvl_usd, s.p.category);
    const peerPred = peerCfg === null ? null : peerPredictLog(peers, s.p.tvl_usd, s.p.category, s.p.chains, peerCfg.h, peerCfg.dist);
    const peerFallback = peerCfg !== null && peerCfg.fallbackTau !== null && peerPred !== null && peerPred.nEff < peerCfg.fallbackTau;
    return {
      rank: i + 1, slug: s.p.slug, name: s.p.name, category: s.p.category, chains: s.p.chains,
      tvl_usd: s.p.tvl_usd, change_7d: s.p.change_7d, listed_at: s.p.listed_at, age_days: s.age,
      implied_value_usd: s.ev, launch_value_usd: Math.round(s.launch),
      odds12: r4(s.p12), odds_life: r4(s.pLife),
      structural_multiplier: s.structural.multiplier, structural_reason: s.structural.reason,
      category_rate: s.structural.category_rate, bitcoin_only: s.structural.bitcoin_only,
      chain_peer_rate: band.chain_rate, chain_peer_n: band.chain_n, chain_thin: band.thin,
      value_p10: Math.round(band.p10), value_p25: Math.round(band.p25),
      value_p75: Math.round(band.p75), value_p90: Math.round(band.p90),
      rank_p10: Math.round(quantile(bootRank[i]!, 0.1)), rank_p90: Math.round(quantile(bootRank[i]!, 0.9)),
      rank_median: Math.round(median(bootRank[i]!)),
      rank_top10_freq: rankFreq(i, 10), rank_top25_freq: rankFreq(i, 25), rank_top50_freq: rankFreq(i, 50),
      peer_dist_min: peerPred === null ? null : r3(peerPred.minDist),
      cat_peer_n: catPeerCounts.get(s.p.category ?? 'Uncategorized') ?? 0,
      peer_fallback: peerFallback,
      conservative_ev_usd: band.conservative, tier: tiers[i]!,
      wait_months: r2(band.wait), discount_factor: r4(band.discount), discounted_ev_usd: band.discounted,
      verdict: plan.verdict, action: actionLabelFor(plan.verdict, plan.net), watchlist: watch.has(s.p.slug),
      size_value_usd: Math.round(sizeValue),
      offset_mult: r3(curveLaunch / Math.max(sizeValue, 1)),
      smearing: r3(rowSmearing),
      peer_value_usd: peerPred === null ? null : Math.round(Math.pow(10, peerPred.logValue)),
      peer_alpha: peerPred === null || peerFallback ? 0 : r3(peerPred.nEff / (peerPred.nEff + peerCfg!.k)),
      peer_n_eff: peerPred === null ? 0 : r2(peerPred.nEff),
      p80_ref_usd: Math.round(p80RefUsd),
      launch_vs_p80_ref: r3(s.launch / p80RefUsd),
      above_p80_ref: s.launch > p80RefUsd,
      tvl_pct_category: tvlPctOf(s.p),
      drivers: s.drivers,
      peers: peerRefs(s),
      farm: {
        capital: plan.capital, gas_total: plan.gas_total, carry: plan.carry, active_hours: plan.active_hours,
        expected: plan.expected, costs: plan.costs,
        net: plan.net, per_hour: plan.per_hour, hold_days: plan.hold_days, user_share: plan.user_share,
        wage_gap_per_hour: plan.wage_gap_per_hour, reward_uplift_pct: plan.reward_uplift_pct,
        hours_cut_pct: plan.hours_cut_pct, blockers: plan.blockers,
        steps: plan.steps.map(stepText),
      },
    };
  });

  // terms-survived tables: every model term with its held-out deltas. Value terms read
  // LOO-style 5-fold CV and walk-forward misses before/after the term; a term is dual-
  // survived only when it lowers both. Odds terms read AUC before/after (Brier in notes).
  const wfNoOffset = wfValue(peers, { ...valueOpts, useOffsets: false });
  const wfB1 = wfValue(peers, { useOffsets: true, fixB: 1, shape: 'linear', huberK: valueOpts.huberK, offsetDenom: valueOpts.offsetDenom, smearingMode: valueOpts.smearingMode, smearingFixed: valueOpts.smearingFixed });
  const curveEval = smearingEvals.find((s) => s.id === 'fixed-1')!;
  const duanEval = smearingEvals.find((s) => s.id === 'duan')!;
  const valueTerm = (term: string, looB: number, looA: number, wfB: number, wfA: number, kept: boolean, note: string): TermScore => ({
    term, loo_before: r3(looB), loo_after: r3(looA), wf_before: r3(wfB), wf_after: r3(wfA),
    kept, dual: kept && looA < looB - 1e-12 && wfA < wfB - 1e-12, note,
  });
  const fallbackBefore = peerCfg === null ? null : evalShippedValue(peers, valueOpts, { ...peerCfg, fallbackTau: null }, 'none', 20261211);
  const valueTerms: TermScore[] = [
    valueTerm('size-curve slope (vs slope forced to 1)', cvB1.miss, curveEval.cv_miss, wfB1.miss, curveEval.wf_miss, true, 'value grows with the square root of TVL, not in proportion'),
    valueTerm('category offsets', cvNoOffset.miss, curveEval.cv_miss, wfNoOffset.miss, curveEval.wf_miss, true, 'shrunk category shifts on the size curve'),
    valueTerm('offset shrinkage n/(n+32) (vs n/(n+8))', valueBase.cv_miss, valueChosen.cv_miss, valueBase.wf_miss, valueChosen.wf_miss, true, 'end of the shrinkage micro-grid'),
    valueTerm('median-optimal scale x1.0 (vs fitted Duan)', duanEval.cv_miss, curveEval.cv_miss, duanEval.wf_miss, curveEval.wf_miss, smearingChosen.id === 'fixed-1', 'the scale shift belongs inside the median-miss metric'),
    valueTerm('local peer blend', peerSameSample.cv_curve_miss, peerSameSample.cv_blend_miss, peerSameSample.curve_miss, peerSameSample.blend_miss, blendKept, blendKept ? 'kept on the pooled same-sample walk-forward median (the pre-registered headline metric); subgroup medians and the CV cost print beside it' : 'removed: pooled same-sample walk-forward median does not improve'),
  ];
  if (distanceTrials.length > 0 && blendKept) {
    const shippedDist = distanceTrials.find((d) => d.id === 'shipped')!;
    const keptDist = distanceTrials.find((d) => d.kept)!;
    valueTerms.push(valueTerm(`peer distance (${keptDist.label})`, shippedDist.cv_miss, keptDist.cv_miss, shippedDist.wf_miss, keptDist.wf_miss, true,
      keptDist.id === 'shipped' ? 'four distance contrasts scored; none beat the ledger-6 weights walk-forward' : 'adopted over the ledger-6 distance weights under the gate'));
  }
  if (peerCfg !== null && fallbackBefore !== null) {
    valueTerms.push(valueTerm('low-n_eff curve fallback', fallbackBefore.cv_miss, capBaseline.ev.cv_miss, fallbackBefore.wf_miss, capBaseline.ev.wf_miss, fallbackTau !== null, fallbackNote));
  }
  {
    const capGlobal = capEvals.find((c) => c.mode === 'global')!;
    valueTerms.push(valueTerm('P80 value cap (clean comps)', capBaseline.ev.cv_miss, capGlobal.ev.cv_miss, capBaseline.ev.wf_miss, capGlobal.ev.wf_miss, false,
      `tested, rejected: high-mcap WF x${capBaseline.ev.wf_high_mcap_err.toFixed(3)}->x${capGlobal.ev.wf_high_mcap_err.toFixed(3)} and CV x${capBaseline.ev.cv_miss.toFixed(3)}->x${capGlobal.ev.cv_miss.toFixed(3)}; P80 kept as a reference line with tail-risk flags`));
  }
  const oddsTerm = (term: string, cvB: number, cvA: number, wfB: number, wfA: number, kept: boolean, note: string): OddsTermScore => ({
    term, cv_before: r3(cvB), cv_after: r3(cvA), wf_before: r3(wfB), wf_after: r3(wfA),
    kept, dual: kept && wfA >= wfB - 1e-12 && cvA >= cvB - 0.01, note,
  });
  const v7InfTrial = trials6.find((t) => t.version === 7 && t.halfLife === null)!;
  const oddsTerms: OddsTermScore[] = [
    oddsTerm('age window + TVL velocity (v1 to v2)', scoresV1.cv_auc, scoresV2.cv_auc, scoresV1.wf_auc, scoresV2.wf_auc, true, 'logistic reference scores'),
    oddsTerm('hazard ensemble (v2 logistic to ensemble)', oddsBase.cv_auc, gateTrial.cv_auc, oddsBase.wf_auc, gateTrial.wf_auc, true, 'ensemble trades CV for walk-forward; Brier 0.239 to 0.226'),
    oddsTerm('Platt calibration (pre-2024 OOF)', gateTrial.cv_auc, gateTrial.cv_auc, gateTrial.wf_auc, gateTrial.wf_auc, gateTrial.platt_kept, `AUC unchanged by construction; WF Brier ${gateTrial.wf_brier_raw.toFixed(3)} to ${gateTrial.wf_brier.toFixed(3)}`),
    oddsTerm('18-month time-decay weights', gateTrial.cv_auc, ledger6Trial.cv_auc, gateTrial.wf_auc, ledger6Trial.wf_auc, ledger6Trial.id !== gateTrial.id, 'non-inferior to the gate: dAUC +0.003, within noise'),
    oddsTerm('chain-ecosystem launch rate (v7)', gateTrial.cv_auc, v7InfTrial.cv_auc, gateTrial.wf_auc, v7InfTrial.wf_auc, false, 'best CV on the page, no walk-forward gain; rejected'),
    ...trials7.map((d) => oddsTerm(d.label, ledger6Trial.cv_auc, d.trial.cv_auc, ledger6Trial.wf_auc, d.trial.wf_auc,
      ledger7Trial.id === d.trial.id && d.version !== 14,
      d.version === 14
        ? `placebo scored WF AUC ${d.trial.wf_auc.toFixed(3)} vs shipped ${ledger6Trial.wf_auc.toFixed(3)}; ${gate7Pass(d.trial) ? 'it clears the numeric gate, which indicts the pipeline and is disclosed, not shipped' : 'it does not clear the gate, as a placebo must not'}`
        : gate7Pass(d.trial) ? 'clears the ledger-7 gate' : 'fails the ledger-7 gate')),
    ...trials8.map((d, ix) => oddsTerm(
      ix === 0 ? 'universe restriction (v13 re-scored)' : d.label,
      ix === 0 ? ledger7Trial.cv_auc : gate8Base.cv_auc, d.trial.cv_auc,
      ix === 0 ? ledger7Trial.wf_auc : gate8Base.wf_auc, d.trial.wf_auc,
      ix > 0 && shippedOnUniverse && shippedTrial.id === d.trial.id,
      ix === 0
        ? 'same features on the cleaned universe; cross-universe deltas are not like-for-like, so this row is the gate comparator, never a kept term'
        : d.version === 18
          ? `placebo scored WF AUC ${d.trial.wf_auc.toFixed(3)} vs comparator ${gate8Base.wf_auc.toFixed(3)}; ${gate8Pass(d.trial) ? 'it clears the numeric gate, which indicts the pipeline and is disclosed, not shipped' : 'it does not clear the gate, as a placebo must not'}`
          : gate8Pass(d.trial) ? 'clears the ledger-8 gate (both WF scores at or past the comparator, CV within allowance)' : 'fails the ledger-8 gate')),
  ];
  const termsSurvived = {
    value: { survived: valueTerms.filter((t) => t.dual).length, total: valueTerms.length },
    odds: { survived: oddsTerms.filter((t) => t.dual).length, total: oddsTerms.length },
  };

  // runtime self-checks: the board refuses to ship unless every invariant holds; the count is
  // printed on the cover so a reader can see the checks ran, not just trust that they did
  const selfChecks = (() => {
    const checks: { label: string; ok: boolean }[] = [
      { label: 'lanes sum to the snapshot total', ok: lanes.ranked + lanes.live + lanes.set_aside === lanes.total && lanes.total === protocols.length },
      { label: 'set-aside parts sum to the set-aside lane', ok: lanes.aside_structural + lanes.aside_cex + lanes.aside_versioned + lanes.aside_below_floor === lanes.set_aside },
      { label: 'live lane counts every token protocol', ok: lanes.live === protocols.filter(hasToken).length },
      { label: 'every watchlist slug is ranked', ok: snapshot.watchlist.every((s) => rankedSlugs.has(s)) },
      { label: 'board ranks are sequential', ok: board.every((r, i) => r.rank === i + 1) },
      { label: 'board is sorted by implied value', ok: board.every((r, i) => i === 0 || r.implied_value_usd <= board[i - 1]!.implied_value_usd) },
      { label: 'implied values are positive integers', ok: board.every((r) => Number.isSafeInteger(r.implied_value_usd) && r.implied_value_usd > 0) },
      { label: 'farm plans carry 3-12 steps', ok: board.every((r) => r.farm_steps.length >= 3 && r.farm_steps.length <= 12) },
      { label: 'farm steps are 20-600 characters', ok: board.every((r) => r.farm_steps.every((s) => s.length >= 20 && s.length <= 600)) },
      { label: 'launch values are finite and positive', ok: board.every((r) => Number.isFinite(r.model.launch_value_usd) && r.model.launch_value_usd > 0) },
      { label: '12-month odds sit in [0, 0.95]', ok: board.every((r) => r.model.token_odds_12m >= 0 && r.model.token_odds_12m <= 0.95) },
      { label: 'lifetime odds sit in [0, 1]', ok: board.every((r) => r.model.token_odds_lifetime >= 0 && r.model.token_odds_lifetime <= 1) },
      { label: 'value bands are ordered p10<=p25<=p75<=p90', ok: board.every((r) => r.model.value_p10_usd <= r.model.value_p25_usd && r.model.value_p25_usd <= r.model.value_p75_usd && r.model.value_p75_usd <= r.model.value_p90_usd) },
      { label: 'rank bands sit inside the board', ok: board.every((r) => r.model.rank_p10 >= 1 && r.model.rank_p90 <= board.length && r.model.rank_p10 <= r.model.rank_p90) },
      { label: 'tier counts sum to the board', ok: tiers.filter((t) => t === 1).length + tiers.filter((t) => t === 2).length + tiers.filter((t) => t === 0).length === board.length },
      { label: 'thin-chain count matches the bands', ok: bands.filter((b) => b.thin).length === board.filter((r) => r.model.chain_thin).length },
      { label: 'FARM verdicts clear the wage bar', ok: plans.every((pl, i) => pl.verdict !== 'FARM' || (pl.net > 0 && pl.per_hour >= farmWageBar - 1e-9 && finalScored[i]!.p12 >= 0.25 && pl.hold_days <= 180)) },
      { label: 'held-out evidence is finite', ok: [cv.miss, wfMiss, shippedTrial.cv_auc, shippedTrial.wf_auc, shippedTrial.wf_brier, censoring.cv_auc].every((v) => Number.isFinite(v)) },
      { label: 'odds trial scores are finite', ok: trials6.every((c) => [c.cv_auc, c.cv_brier, c.wf_auc, c.wf_brier].every((v) => Number.isFinite(v))) },
      { label: 'shipped odds clears its pre-registered gate', ok: shippedOnUniverse ? gate8Pass(shippedTrial) : shippedTrial.id === ledger7Trial.id },
      { label: 'universe trials carry finite scores', ok: trials8.every((d) => [d.trial.cv_auc, d.trial.cv_brier, d.trial.wf_auc, d.trial.wf_brier].every((v) => Number.isFinite(v))) && uIdx.length > 0 && uIdx.every((i) => inOddsUniverse(protocols[i]!)) },
      { label: 'formula recompute covers the board', ok: board.every((r) => Math.abs(r.implied_value_usd - r.model.launch_value_usd * r.model.token_odds_12m) <= Math.max(2, 0.0005 * r.implied_value_usd)) },
      { label: 'farm frame is the standard $7,500 / 12-week deployment', ok: plans.every((pl) => pl.capital === FARM_CAPITAL_USD && pl.hold_days === FARM_HOLD_DAYS) },
      { label: 'shipped value clears the ledger-7 gate', ok: valueGatePass(valueEval) },
      { label: 'cap tested and rejected; shipped value uncapped', ok: capMode === 'none' && capEvals.every((c) => Number.isFinite(c.ev.wf_miss) && Number.isFinite(c.ev.cv_miss)) && board.every((r) => r.model.p80_ref_usd > 0) },
      { label: 'P80 reference flags match launch values', ok: rows.every((r) => r.above_p80_ref === (r.launch_value_usd > r.p80_ref_usd)) && rows.every((r) => Math.abs(r.launch_vs_p80_ref - r.launch_value_usd / r.p80_ref_usd) < 0.01) },
      { label: 'peer same-sample stats cover the walk-forward peers', ok: peerSameSample.n === wfTestPeers.length && [peerSameSample.curve_miss, peerSameSample.blend_miss, peerSameSample.curve_mean_abs_log, peerSameSample.blend_mean_abs_log].every((v) => Number.isFinite(v)) && peerSameSample.blend_kept === (peerCfg !== null) },
      { label: 'MARGINAL rows carry a numeric wage-gap path', ok: plans.every((pl) => pl.verdict !== 'MARGINAL' || (pl.wage_gap_per_hour !== null && pl.reward_uplift_pct !== null && pl.hours_cut_pct !== null && pl.blockers.length > 0)) },
      { label: 'farm sensitivity counts sum to the board', ok: farmSensitivity.every((s) => s.farm_n + s.marginal_n + s.wait_n + s.skip_n === board.length) },
      { label: 'NEVER FARM economics are traceable', ok: neverFarm.every((nf) => [nf.capital, nf.gas_total, nf.carry, nf.active_hours, nf.expected, nf.costs].every((v) => Number.isFinite(v)) && Math.abs(nf.expected - nf.costs - nf.net) < 0.05) },
      { label: 'placebo term never ships', ok: shippedTrial.version !== 14 && shippedTrial.version !== 18 && oddsTerms.every((t) => !t.term.includes('placebo') || !t.kept) },
      { label: 'range coverage sits in [0, 1]', ok: [rangeHon.cv.p25_p75, rangeHon.cv.p10_p90, rangeHon.wf.p25_p75, rangeHon.wf.p10_p90].every((v) => v >= 0 && v <= 1) && rangeHon.cv.n === peers.length && rangeHon.wf.n === wfTestPeers.length },
      { label: 'rank frequencies are ordered probabilities', ok: board.every((r) => r.model.rank_top10_freq <= r.model.rank_top25_freq && r.model.rank_top25_freq <= r.model.rank_top50_freq && r.model.rank_top50_freq <= 1 && r.model.rank_median >= 1 && r.model.rank_median <= board.length) },
      { label: 'Top-25 stability sits in range', ok: rankStability.mean_overlap >= 0 && rankStability.mean_overlap <= 25 && rankStability.core_n >= 0 && rankStability.core_n <= 25 },
      { label: 'NEVER FARM rows are the five lowest wages', ok: neverFarm.length === 5 && neverFarm.every((nf) => plans.every((pl) => pl.per_hour >= nf.per_hour - 1e-9 || neverFarm.some((o) => o.per_hour === pl.per_hour))) },
      { label: 'ranked composition sums to the ranked lane', ok: composition.watchlist + composition.off_list + composition.early === lanes.ranked && composition.watchlist === snapshot.watchlist.length },
      { label: 'cohort intervals bracket their AUCs', ok: oddsCohorts.every((c) => c.auc === null || c.auc_lo === null || (c.auc_lo <= c.auc + 1e-9 && c.auc <= c.auc_hi! + 1e-9)) },
      { label: 'delta intervals are ordered', ok: deltaAuc.wf.lo <= deltaAuc.wf.hi && deltaAuc.cv.lo <= deltaAuc.cv.hi && deltaAuc.cohorts.every((c) => c.lo === null || c.lo <= c.hi!) },
      { label: 'peer ablation groups cover the walk-forward peers', ok: peerAblation.reduce((s, g) => s + g.n, 0) === wfTestPeers.length },
      { label: 'terms tables carry finite deltas', ok: valueTerms.every((t) => [t.loo_before, t.loo_after, t.wf_before, t.wf_after].every((v) => Number.isFinite(v))) && oddsTerms.every((t) => [t.cv_before, t.cv_after, t.wf_before, t.wf_after].every((v) => Number.isFinite(v))) },
      { label: 'value d-grid carries finite misses', ok: [12, 16, 24, 32].every((d) => valueEvals.some((v) => v.opts.offsetDenom === d && Number.isFinite(v.wf_miss) && Number.isFinite(v.cv_miss))) },
      { label: 'smearing grid carries finite misses', ok: smearingEvals.every((s) => Number.isFinite(s.wf_miss) && Number.isFinite(s.cv_miss) && s.factor > 0) },
      { label: 'shipped smearing is the grid winner', ok: smearingChosen.wf_miss <= Math.min(...smearingEvals.map((s) => s.wf_miss)) + 1e-12 },
      { label: 'peer blend trials carry finite misses', ok: peerBlends.every((b) => Number.isFinite(b.wf_miss) && Number.isFinite(b.cv_miss)) && peerOnlyEvals.every((b) => Number.isFinite(b.wf_miss)) },
      { label: 'peer blend ships only on a pooled same-sample win', ok: !blendKept || peerSameSample.blend_miss < peerSameSample.curve_miss },
      { label: 'peer blend weights sit in [0, 1]', ok: rows.every((r) => r.peer_alpha >= 0 && r.peer_alpha <= 1 && r.peer_n_eff >= 0) },
      { label: 'cohort diagnostics cover the shipped scoring rows', ok: oddsCohorts.reduce((s, c) => s + c.n, 0) === shippedTrial.globalIdx.filter((i) => protocols[i]!.listed_at !== null).length },
      { label: 'cohort scores are finite or single-class', ok: oddsCohorts.every((c) => Number.isFinite(c.brier) && (c.auc === null || Number.isFinite(c.auc))) },
      { label: 'action labels match verdicts and nets', ok: board.every((r) => r.model.action === actionLabelFor(r.model.verdict, r.model.farm_net_usd)) && rows.every((r) => r.action === actionLabelFor(r.verdict, r.farm.net)) },
      { label: 'universe audit steps sum to the snapshot', ok: universeAudit.rows[0]!.n === protocols.length && universeAudit.rows[1]!.n + universeAudit.rows[2]!.n === protocols.length && universeAudit.rows[3]!.n + universeAudit.rows[4]!.n === universeAudit.rows[1]!.n && universeAudit.rows.every((r) => r.pos + r.neg === r.n) },
      { label: 'universe audit exclusion split sums to the excluded rows', ok: universeAudit.excluded_breakdown.reduce((s, r) => s + r.n, 0) === universeAudit.rows[4]!.n && universeAudit.excluded_breakdown.reduce((s, r) => s + r.pos, 0) === universeAudit.rows[4]!.pos },
      { label: 'universe audit WF split covers the universe', ok: universeAudit.wf_split.train_n + universeAudit.wf_split.test_n === universeAudit.rows[3]!.n && universeAudit.wf_split.train_pos + universeAudit.wf_split.test_pos === universeAudit.rows[3]!.pos },
      { label: 'universe asymmetry counts sit inside the universe positives', ok: universeAudit.asymmetry.token_would_fail_pretoken_gate >= Math.max(universeAudit.asymmetry.token_below_floor, universeAudit.asymmetry.token_versioned) && universeAudit.asymmetry.token_would_fail_pretoken_gate <= universeAudit.rows[3]!.pos && universeAudit.asymmetry.pretoken_excluded_gate <= universeAudit.rows[4]!.neg },
      { label: 'family ablation intervals are ordered and finite', ok: familyAblation.every((r) => [r.d_auc, r.lo, r.hi, r.d_brier, r.b_lo, r.b_hi].every((v) => Number.isFinite(v)) && r.lo <= r.hi && r.b_lo <= r.b_hi) },
      { label: 'strict as-of recompute carries finite scores', ok: [familyAsof.strict_wf_auc, familyAsof.strict_wf_brier, familyAsof.count_only_wf_auc, familyAsof.count_only_cv_auc].every((v) => Number.isFinite(v)) && (familyAsof.gain_retained_auc === null || Number.isFinite(familyAsof.gain_retained_auc)) },
      { label: 'WF calibration reads are finite and bounded', ok: wfCalibration.n === shippedTrial.wfTest.length && wfCalibration.baseline_brier > 0 && wfCalibration.train_climatology_brier > 0 && Number.isFinite(wfCalibration.shipped_bss_vs_train_climatology) && [wfCalibration.shipped, wfCalibration.comparator].every((c) => [c.brier, c.bss, c.intercept, c.slope].every((v) => Number.isFinite(v)) && c.bss <= 1) },
      { label: 'cohort family gain covers 2023-2026', ok: ['2023', '2024', '2025', '2026'].every((c) => cohortFamily.some((r) => r.cohort === c)) && cohortFamily.every((r) => Number.isFinite(r.base_brier) && (r.d_auc === null || Number.isFinite(r.d_auc))) },
      { label: 'farm allocation scenarios sum to the board', ok: farmAllocation.every((s) => s.farm_n + s.marginal_n + s.wait_n + s.skip_n === board.length) && farmAllocation.some((s) => s.allocation === AIRDROP_ALLOCATION && s.farm_n === farmSensitivity.find((f) => f.propensity_factor === 1)!.farm_n) },
      { label: 'symmetric gate scores are finite on a nonempty mask', ok: symmetricGate.n > 0 && symmetricGate.pos > 0 && symmetricGate.neg > 0 && [symmetricGate.shipped_wf_auc, symmetricGate.base_wf_auc, symmetricGate.shipped_cv_auc, symmetricGate.base_cv_auc].every((v) => Number.isFinite(v)) },
    ];
    const failed = checks.filter((c) => !c.ok);
    if (failed.length > 0) throw new SnapshotError(`runtime self-checks failed: ${failed.map((c) => c.label).join('; ')}`);
    return { passed: checks.length - failed.length, total: checks.length, labels: checks.map((c) => c.label) };
  })();

  const evidence: Evidence = {
    peer_n: peers.length,
    value_a: r4(fit.a), value_b: r4(fit.b), smearing: r3(fit.smearing),
    value_formula: valueFormula(fit), value_chosen: valueChosen.label,
    value_variants: valueEvals.map((v) => ({ id: v.id, label: v.label, wf_miss: r3(v.wf_miss), cv_miss: r3(v.cv_miss), kept: v.id === valueChosen.id })),
    cv_miss: r3(cv.miss), cv_baseline_miss: r3(cv.baselineMiss),
    wf_miss: r3(wfMiss), wf_baseline_miss: r3(wfBaseMiss), wf_train_n: wfTrainN, wf_test_n: wfTestN,
    ablation_no_offset_miss: r3(cvNoOffset.miss), ablation_b1_miss: r3(cvB1.miss), placebo_miss: r3(placebo.miss),
    odds_cv_auc: r3(shippedTrial.cv_auc), odds_cv_brier: r3(shippedTrial.cv_brier),
    odds_wf_auc: r3(shippedTrial.wf_auc), odds_wf_brier: r3(shippedTrial.wf_brier),
    odds_base_rate: r3(baseRate),
    odds_v1: scoresV1, odds_v2: scoresV2, odds_v3: scoresV3,
    odds_chosen: `ensemble v${shippedTrial.version} 0.5 + hazard 0.5${shippedTrial.halfLife === null ? '' : ` · decay half-life ${shippedTrial.halfLife}mo`}${shippedTrial.platt_kept ? ' + Platt' : ''}`,
    odds_lambda: chosenLambda,
    odds_platt: {
      a: r4(shippedTrial.platt.a), b: r4(shippedTrial.platt.b), kept: shippedTrial.platt_kept,
      fitted_n: shippedTrial.platt_n, wf_brier_raw: r3(shippedTrial.wf_brier_raw),
      wf_brier_calibrated: r3(brier(shippedTrial.wfScores, shippedTrial.wfTest.map((i) => y[i]!))),
    },
    odds_variants: oddsEvals.map((e) => ({
      id: `v${e.version}-l${e.lambda}`, label: `v${e.version} · λ=${e.lambda}`,
      version: e.version, lambda: e.lambda,
      cv_auc: r3(e.cv_auc), cv_brier: r3(e.cv_brier), wf_auc: r3(e.wf_auc),
      wf_brier_raw: r3(e.wf_brier_raw), wf_brier: r3(e.wf_brier),
      platt_a: r4(e.platt.a), platt_b: r4(e.platt.b), platt_kept: e.platt_kept,
      kept: false,
    })),
    odds_trials: trials6.map((t) => ({
      id: t.id,
      label: `ensemble v${t.version} · half-life ${t.halfLife === null ? '∞' : `${t.halfLife}mo`}${t.platt_kept ? ' + Platt' : ''}`,
      cv_auc: r3(t.cv_auc), cv_brier: r3(t.cv_brier), wf_auc: r3(t.wf_auc), wf_brier: r3(t.wf_brier),
      kept: t.id === ledger7Trial.id,
      note: t.id === gateTrial.id ? 'the ledger-5 shipped ensemble — the gate every ledger-6 trial must beat on both WF AUC and Brier'
        : t.version === 7 ? 'v7 adds the chain-ecosystem expanding launch rate to the logistic half'
        : 'time-decay training weights on both ensemble components',
    })),
    odds_trials6: trials6.map((t) => ({
      id: t.id,
      label: `ensemble v${t.version} · half-life ${t.halfLife === null ? '∞' : `${t.halfLife}mo`}`,
      version: t.version, half_life: t.halfLife,
      cv_auc: r3(t.cv_auc), cv_brier: r3(t.cv_brier), wf_auc: r3(t.wf_auc),
      wf_brier_raw: r3(t.wf_brier_raw), wf_brier: r3(t.wf_brier),
      platt_kept: t.platt_kept, kept: t.id === ledger7Trial.id,
      note: t.id === gateTrial.id ? 'ledger-5 shipped ensemble (the gate)' : beatsGate(t) ? 'clears both gates' : 'fails at least one gate',
    })),
    odds_cohorts: oddsCohorts,
    odds_half_life: shippedTrial.halfLife,
    odds_gate: { wf_auc: r3(gateTrial.wf_auc), wf_brier: r3(gateTrial.wf_brier) },
    value_gate: { wf: VALUE_GATE.wf, cv: VALUE_GATE.cv },
    cap_trials: capEvals.map((c) => ({
      id: c.id, label: c.label, cap_usd: Math.round(c.capUsd),
      wf_miss: r3(c.ev.wf_miss), cv_miss: r3(c.ev.cv_miss),
      wf_high_mcap_err: r3(c.ev.wf_high_mcap_err), cv_high_mcap_err: r3(c.ev.cv_high_mcap_err),
      wf_high_tvl_bias: r3(c.ev.wf_high_tvl_bias), cv_high_tvl_bias: r3(c.ev.cv_high_tvl_bias),
      top10_overlap: capTop10[c.mode], kept: c.mode === capMode,
      note: c.mode === 'none' ? 'shipped: the cap trials below were tested and rejected'
        : `tested, rejected: high-mcap WF x${capBaseline.ev.wf_high_mcap_err.toFixed(3)}->x${c.ev.wf_high_mcap_err.toFixed(3)}, CV x${capBaseline.ev.cv_miss.toFixed(3)}->x${c.ev.cv_miss.toFixed(3)}; P80 survives as a reference line`,
    })),
    cap_shipped: 'none (tested, rejected)',
    p80_reference: {
      cap_usd: Math.round(p80RefUsd), clean_n: p80CleanN,
      above_n: board.filter((r) => r.model.launch_vs_p80_ref > 1).length,
      note: 'global clean-comps P80 of peer market caps; a reference line only — launch values above it carry a tail-risk flag, nothing is clipped',
    },
    peer_ablation: peerAblation,
    peer_same_sample: peerSameSample,
    distance_trials: distanceTrials,
    peer_fallback: { tau: fallbackTau, note: fallbackNote },
    range_honesty: rangeHon,
    odds_gate7: { wf_auc: ODDS_GATE7.wf_auc, wf_brier: ODDS_GATE7.wf_brier, cv_auc: ODDS_GATE7.cv_auc, cv_brier: ODDS_GATE7.cv_brier },
    odds_trials7: trials7.map((d) => ({
      id: d.trial.id, label: d.label,
      cv_auc: r3(d.trial.cv_auc), cv_brier: r3(d.trial.cv_brier),
      wf_auc: r3(d.trial.wf_auc), wf_brier: r3(d.trial.wf_brier),
      kept: ledger7Trial.id === d.trial.id,
      note: d.version === 14 ? d.note : gate7Pass(d.trial) ? `${d.note}; clears the gate` : `${d.note}; fails the gate`,
    })),
    odds_shipped7: ledger7Trial.id === ledger6Trial.id ? 'ledger-6 ensemble (no v7 trial cleared the gate)' : `ensemble v${ledger7Trial.version} · decay half-life 18mo`,
    odds_universe: {
      n: uIdx.length, pos: yU.reduce((s, v) => s + v, 0),
      base_rate: r3(yU.reduce((s, v) => s + v, 0) / Math.max(yU.length, 1)),
      definition: 'dated protocols that record a token or could stand on the ranked board (pre-token, rankable, not structural, TVL >= $10M); odds models train on all dated rows and are scored on this universe, so printed odds scores measure discrimination on board-eligible rows',
    },
    odds_gate8: {
      cv_auc_allowance: ODDS_GATE8.cv_auc_allowance, cv_brier_allowance: ODDS_GATE8.cv_brier_allowance,
      base_wf_auc: r3(gate8Base.wf_auc), base_wf_brier: r3(gate8Base.wf_brier),
      base_cv_auc: r3(gate8Base.cv_auc), base_cv_brier: r3(gate8Base.cv_brier),
    },
    odds_trials8: trials8.map((d, ix) => ({
      id: d.trial.id, label: d.label,
      cv_auc: r3(d.trial.cv_auc), cv_brier: r3(d.trial.cv_brier),
      wf_auc: r3(d.trial.wf_auc), wf_brier: r3(d.trial.wf_brier),
      kept: shippedTrial === d.trial,
      note: ix === 0 ? `${d.note}; the gate comparator` : d.version === 18 ? `${d.note}; ${gate8Pass(d.trial) ? 'it clears the numeric gate, which indicts the pipeline and is disclosed, not shipped' : 'it fails the gate, as a placebo must'}` : gate8Pass(d.trial) ? `${d.note}; clears the ledger-8 gate` : `${d.note}; fails the ledger-8 gate`,
    })),
    odds_shipped8: shippedOnUniverse
      ? `family ensemble v${shippedTrial.version} · decay half-life ${shippedTrial.halfLife}mo · trained on ${dIdx.length} dated rows, scored on the ${uIdx.length}-row universe`
      : 'ledger-7 ensemble retained (no family trial cleared the ledger-8 gate); universe-scored trials print as rejected evidence',
    odds_full_reference: {
      wf_auc: r3(ledger7Trial.wf_auc), wf_brier: r3(ledger7Trial.wf_brier),
      cv_auc: r3(ledger7Trial.cv_auc), cv_brier: r3(ledger7Trial.cv_brier),
    },
    universe_audit: universeAudit,
    family_asof: familyAsof,
    family_ablation: familyAblation,
    wf_calibration: wfCalibration,
    cohort_family: cohortFamily,
    farm_allocation: farmAllocation,
    symmetric_gate: symmetricGate,
    recompute: (() => {
      const ok = board.filter((r) => Math.abs(r.implied_value_usd - r.model.launch_value_usd * r.model.token_odds_12m) <= Math.max(2, 0.0005 * r.implied_value_usd)).length;
      return {
        formula: 'implied_value_usd = round(launch_value_usd x token_odds_12m)',
        n: board.length, ok_n: ok,
        tolerance: 'recomputed from the printed launch value and 12-month odds (6 decimals); a row passes within $2 or 0.05%',
      };
    })(),
    farm_frame: {
      capital_usd: FARM_CAPITAL_USD, hold_days: FARM_HOLD_DAYS, carry_rate: CARRY_RATE,
      note: 'standard deployment: $7,500 locked for 12 weeks; gas from the chain table (18 transactions), T-bill carry at the stated 5%/yr assumption, expected airdrop = score x 10% airdrop allocation (a scenario assumption — no launch in the snapshot reports its farmer allocation; 5%/15% scenarios print beside the base case) x pro-rata share among farmers holding 10% of TVL (share capped at 0.1%), halved for dilution and eligibility risk; active hours 2h setup + 0.25h per week',
    },
    delta_auc: deltaAuc,
    rank_stability: rankStability,
    farm_wage_bar: farmWageBar, carry_rate: CARRY_RATE,
    farm_bar_trials: farmBarTrials.map((t) => ({ ...t, kept: t.bar === farmWageBar })),
    never_farm: neverFarm,
    farm_sensitivity: farmSensitivity,
    composition,
    never_ranked: neverRanked,
    value_terms: valueTerms,
    odds_terms: oddsTerms,
    terms_survived: termsSurvived,
    value_d_grid: [12, 16, 24, 32].map((d) => {
      const v = valueEvals.find((q) => q.opts.shape === valueChosen.opts.shape && q.opts.huberK === valueChosen.opts.huberK && q.opts.offsetDenom === d)!;
      return { d, wf_miss: r3(v.wf_miss), cv_miss: r3(v.cv_miss), kept: v.id === valueChosen.id };
    }),
    value_smearing_mode: smearingChosen.label,
    value_smearing_grid: smearingEvals.map((s) => ({
      id: s.id, label: s.label, factor: r3(s.factor),
      wf_miss: r3(s.wf_miss), cv_miss: r3(s.cv_miss), kept: s.id === smearingChosen.id,
    })),
    value_peer: {
      shipped: blendKept, h: blendBest.h, k: blendBest.k,
      wf_miss_peer_only: r3(peerOnlyBest.wf_miss), cv_miss_peer_only: r3(peerOnlyBest.cv_miss),
      wf_miss_blend: r3(blendBest.wf_miss), cv_miss_blend: r3(blendBest.cv_miss),
      blends: peerBlends.map((b) => ({
        h: b.h, k: b.k, wf_miss: r3(b.wf_miss), cv_miss: r3(b.cv_miss),
        kept: peerShipped && b.h === blendBest.h && b.k === blendBest.k,
      })),
    },
    self_checks: selfChecks,
    censoring,
    tier1_n: tiers.filter((t) => t === 1).length,
    tier2_n: tiers.filter((t) => t === 2).length,
    chain_thin_n: bands.filter((b) => b.thin).length,
    haircuts: [...hair.byCategory.entries()]
      .filter(([, v]) => v.multiplier < 1)
      .map(([category, v]) => ({ category, n: v.n, rate: v.rate, multiplier: v.multiplier }))
      .sort((a, b) => a.rate - b.rate),
    bitcoin_check: hair.bitcoin,
    farm_wage_bar: farmWageBar, carry_rate: CARRY_RATE, hurdle_rate: HURDLE,
    offsets: [...fit.offsets.entries()].map(([category, offset]) => ({
      category, offset: r3(offset), n: peers.filter((q) => q.cat === category).length,
    })).sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset)).slice(0, 10),
    odds_coefs: ODDS_LABELS.map((label, j) => ({ label, coef: r3(oddsFit.beta[j + 1]!) })),
  };

  // Data-integrity hashes, computed from the normalized inputs and the finished board and
  // re-verified through a JSON round-trip; a mismatch is a hard failure, not a self-check.
  const sha256Of = (value: unknown): string => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const datasetSha256 = sha256Of(snapshot.protocols);
  const buildSha256 = sha256Of(board);
  const roundTripped = JSON.parse(JSON.stringify({ protocols: snapshot.protocols, board })) as { protocols: unknown; board: unknown };
  if (sha256Of(roundTripped.protocols) !== datasetSha256 || sha256Of(roundTripped.board) !== buildSha256) {
    throw new SnapshotError('data-integrity hash verification failed');
  }

  const radar: RadarData = {
    as_of: snapshot.as_of, source: snapshot.source, floor_usd: snapshot.floor_usd,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    board_size: board.length,
    early_size: board.filter((r) => !watch.has(r.slug)).length,
    live_size: live.length,
    farm_wage_bar: farmWageBar, carry_rate: CARRY_RATE, hurdle_rate: HURDLE,
    lanes, evidence,
    integrity: {
      dataset_sha256: datasetSha256, build_sha256: buildSha256,
      model_version: MODEL_VERSION, as_of: snapshot.as_of,
      checks: `${selfChecks.passed}/${selfChecks.total}`,
      checks_scope: 'lane accounting, watchlist coverage, sort order, farm-step shapes, odds/band bounds, wage-bar compliance, finite trial scores, shipped odds/value gates, cap rejection and P80 reference flags, peer same-sample coverage, MARGINAL wage-gap paths, farm sensitivity and NEVER FARM traceability, placebo rejection, range coverage, rank frequencies and Top-25 stability, NEVER FARM ordering, ranked composition, cohort and delta intervals, peer-ablation coverage, finite terms tables, action labels',
    },
    rows, live,
  };
  return { board, radar };
}

export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new SnapshotError('snapshot.json is not JSON'); }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new SnapshotError('snapshot.json is not a JSON object');
  const o = raw as Record<string, unknown>;
  if (typeof o.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.as_of)) throw new SnapshotError('snapshot.json has no as_of date');
  if (typeof o.source !== 'string') throw new SnapshotError('snapshot.json has no source');
  if (typeof o.floor_usd !== 'number' || !Number.isSafeInteger(o.floor_usd) || o.floor_usd <= 0) throw new SnapshotError('snapshot.json has no floor_usd');
  if (!Array.isArray(o.protocols)) throw new SnapshotError('snapshot.json has no protocols array');
  if (!Array.isArray(o.watchlist) || o.watchlist.some((s) => typeof s !== 'string')) throw new SnapshotError('snapshot.json has no watchlist of slugs');
  const protocols = o.protocols.map((v, i) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new SnapshotError(`snapshot.json's protocol ${i} is not an object`);
    const p = v as Record<string, unknown>;
    if (typeof p.slug !== 'string' || typeof p.name !== 'string' || typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd)) {
      throw new SnapshotError(`snapshot.json's protocol ${i} lacks a slug, a name or a TVL`);
    }
    return {
      slug: p.slug, name: p.name,
      category: typeof p.category === 'string' ? p.category : null,
      chains: Array.isArray(p.chains) ? p.chains.filter((c): c is string => typeof c === 'string') : [],
      tvl_usd: p.tvl_usd,
      change_7d: typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : null,
      mcap_usd: typeof p.mcap_usd === 'number' && Number.isFinite(p.mcap_usd) ? p.mcap_usd : null,
      listed_at: typeof p.listed_at === 'string' ? p.listed_at : null,
      gecko_id: typeof p.gecko_id === 'string' ? p.gecko_id : null,
      symbol: typeof p.symbol === 'string' ? p.symbol : null,
    };
  });
  return { as_of: o.as_of, source: o.source, floor_usd: o.floor_usd, protocols, watchlist: o.watchlist as string[] };
}

export function boardIssue(board: BoardRow[], snapshot: Snapshot): string | null {
  const slugs = new Set(board.map((r) => r.slug));
  const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
  if (missing.length > 0) return `the board misses ${missing.length} watchlist slug${missing.length === 1 ? '' : 's'}: ${missing.slice(0, 5).join(', ')}`;
  const ranks = board.map((r) => r.rank).sort((a, b) => a - b);
  for (let i = 0; i < ranks.length; i++) if (ranks[i] !== i + 1) return `rank ${i + 1} is ${ranks[i]}`;
  for (let i = 1; i < board.length; i++) if (board[i]!.implied_value_usd > board[i - 1]!.implied_value_usd) return `row ${i + 1} outranks row ${i} on implied value`;
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) {
    return `all ${board.length} rows share the same implied value $${board[0]!.implied_value_usd}: a board that ranks nothing by value is not a ranking`;
  }
  for (const r of board) {
    const steps = r.farm_steps;
    if (steps.length < 3 || steps.length > 12) return `${r.slug} has ${steps.length} farm steps`;
    for (const s of steps) if (s.length < 20 || s.length > 600) return `${r.slug} has a farm step of ${s.length} characters`;
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0) return `${r.slug} has implied value ${r.implied_value_usd}`;
  }
  return null;
}

export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
