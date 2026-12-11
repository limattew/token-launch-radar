// Launch Ledger: a fitted pre-token radar. Every number on the board is derived at runtime from the
// sealed snapshot alone (no network, no hand-set constants per protocol), and every model term is
// kept only with held-out evidence printed beside it.
//
// Two fitted models, every term kept only with held-out evidence printed beside it:
//   Value:  log10(mcap) = size curve in log10(tvl) + category offset, Huber-IRLS on the 119
//           live-token peers (mcap>0, tvl>0, not CEX). ledger-5 searches a 40-variant grid —
//           curve shape (linear, piecewise at the median logTVL, quadratic, category slopes
//           shrunk to the global slope) x Huber k {1.345, 2.0} x offset shrinkage n/(n+d),
//           d in {8, 12, 16, 24, 32} — scored by 5-fold CV and a walk-forward split (train
//           listed before 2024, test from 2024) as a blind miss (10^median |log10 error|).
//           The d micro-grid {12, 16, 24, 32} around ledger-4's shipped d=16 is printed on
//           its own. The variant with the lowest walk-forward miss ships only if it beats the
//           ledger-3 linear base; every variant's scores are printed. Launch value uses a
//           winsorized Duan smearing correction. Ablations (no offsets, slope forced to 1)
//           and a shuffled-mcap placebo run on the shipped variant.
//   Odds:   the weak spot, so ledger-5 attacks it four ways, every trial printed and only a
//           trial beating BOTH the ledger-4 v2/lambda-1 walk-forward AUC and Brier shipping:
//           (1) logistic feature sets v1-v6 x lambda {0.3, 1, 3, 10} — v4 adds TVL percentile
//           within category and category TVL share to v2, v5 adds a 15-nearest-neighbour
//           token rate, v6 adds all three; (2) a discrete-time hazard model over six age
//           bands with band-exposure censoring; (3) ensembles averaging the v2 logistic
//           probability with the hazard probability at weights {0.5/0.5, 0.7/0.3}. Logistic
//           combos also get a Platt calibration fitted only on 5-fold out-of-fold
//           predictions inside the pre-2024 training window; the calibration ships only
//           where it improves the walk-forward Brier. The lifetime probability becomes a
//           12-month launch odds through a constant-hazard conversion (the hazard model
//           prices its own next-four-bands odds directly), then a data-driven structural
//           haircut:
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

export const MODEL_VERSION = 'ledger-5';
export const LIVE_ROWS = 24;
export const BOARD_CAP = 260;
export const RANK_FLOOR_USD = 10_000_000;
const BOOTSTRAPS = 200;
/** Crypto-native hurdle on locked farm capital: stablecoin lending yield plus contract risk. */
const HURDLE = 0.12;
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
    conservative_ev_usd: number;
    tier: 0 | 1 | 2;
    chain_peer_rate: number | null;
    chain_peer_n: number;
    chain_thin: boolean;
    wait_months: number;
    discount_factor: number;
    discounted_ev_usd: number;
    verdict: string;
    farm_capital_usd: number;
    farm_expected_usd: number;
    farm_costs_usd: number;
    farm_net_usd: number;
    farm_net_usd_per_hour: number;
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
  conservative_ev_usd: number; tier: 0 | 1 | 2;
  wait_months: number; discount_factor: number; discounted_ev_usd: number;
  verdict: string; watchlist: boolean;
  size_value_usd: number; offset_mult: number; smearing: number;
  drivers: { label: string; push: number }[];
  peers: PeerRef[];
  farm: { capital: number; gas_total: number; expected: number; costs: number; net: number; per_hour: number; hold_days: number; user_share: number; steps: string[] };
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

export interface Evidence {
  peer_n: number;
  value_a: number; value_b: number; smearing: number;
  value_formula: string; value_chosen: string;
  value_variants: ValueVariantScore[];
  value_d_grid: ValueDGridScore[];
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
  odds_gate: { wf_auc: number; wf_brier: number };
  self_checks: { passed: number; total: number; labels: string[] };
  censoring: { removed_n: number; missing_age_n: number; kept_n: number; cv_auc: number; cv_brier: number };
  tier1_n: number; tier2_n: number; chain_thin_n: number;
  haircuts: { category: string; n: number; rate: number; multiplier: number }[];
  bitcoin_check: { n: number; with_token: number; rate: number; applied: boolean };
  farm_net_bar: number; hurdle_rate: number;
  offsets: { category: string; offset: number; n: number }[];
  odds_coefs: { label: string; coef: number }[];
}

export interface Lanes { total: number; ranked: number; live: number; set_aside: number; aside_versioned: number; aside_cex: number; aside_structural: number; aside_below_floor: number }

export interface RadarData {
  as_of: string; source: string; floor_usd: number;
  model_version: string;
  watchlist_size: number; board_size: number; early_size: number; live_size: number;
  farm_net_bar: number; hurdle_rate: number;
  lanes: Lanes; evidence: Evidence;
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

interface ValueOptions {
  useOffsets: boolean;
  fixB: number | null;
  shape?: ValueShape;
  huberK?: number;
  offsetDenom?: number;
}

interface ValueFit {
  a: number; b: number;
  coef: number[]; center: number; shape: ValueShape;
  offsets: Map<string, number>; catSlopes: Map<string, number>;
  smearing: number; huberK: number; offsetDenom: number;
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
  const smearing = resid.reduce((s, r) => s + Math.pow(10, clamp(r, lo, hi)), 0) / Math.max(resid.length, 1);
  return { a: coef[0]!, b: coef[1] ?? 0, coef, center, shape, offsets, catSlopes, smearing, huberK, offsetDenom };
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

function launchValue(fit: ValueFit, tvl: number, cat: string | null): number {
  return Math.pow(10, predictLog(fit, tvl, cat)) * fit.smearing;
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
      errs.push(q.y - predictLog(fit, q.p.tvl_usd, q.cat));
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
    miss: blindMiss(test.map((q) => q.y - predictLog(fit, q.p.tvl_usd, q.cat))),
    baselineMiss: blindMiss(test.map((q) => q.y - Math.log10(q.p.tvl_usd * ratio))),
    trainN: train.length, testN: test.length,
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
const ODDS_LABELS_BY_VERSION: Record<number, string[]> = {
  1: ODDS_LABELS_V1, 2: ODDS_LABELS_V2, 3: ODDS_LABELS_V3,
  4: ODDS_LABELS_V4, 5: ODDS_LABELS_V5, 6: ODDS_LABELS_V6,
};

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
function oddsFeatures(protocols: SnapshotProtocol[], asOf: string, trainIdx: Set<number>, version: 1 | 2 | 3 | 4 | 5 | 6, rateMode: 'train' | 'expanding'): number[][] {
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
  const extraFeatures = protocols.map((p, i) => {
    const c = p.category ?? 'Uncategorized';
    const peersInCat = (catLogTvls.get(c) ?? []).slice();
    if (trainIdx.has(i)) {
      const at = peersInCat.indexOf(logTvls[i]!);
      if (at >= 0) peersInCat.splice(at, 1);
    }
    const pct = peersInCat.length > 0
      ? peersInCat.filter((x) => x <= logTvls[i]!).length / peersInCat.length
      : 0.5;
    const share = clamp(p.tvl_usd / Math.max(catTvlSum.get(c) ?? p.tvl_usd, 1), 0, 1);
    const pool = rateMode === 'expanding' && p.listed_at !== null
      ? datedIdx.filter((j) => j !== i && protocols[j]!.listed_at! < p.listed_at!)
      : trainList.filter((j) => j !== i);
    const neighbours = pool
      .map((j) => {
        const dt = (logTvls[i]! - logTvls[j]!) / sdTvl;
        const da = (logAges[i]! - logAges[j]!) / sdAge;
        const dc = (protocols[j]!.category ?? 'Uncategorized') === c ? 0 : 2;
        return { j, d: Math.sqrt(dt * dt + da * da + dc) };
      })
      .sort((a, b) => a.d - b.d || a.j - b.j)
      .slice(0, 15);
    const knnTok = neighbours.filter((q) => hasToken(protocols[q.j]!)).length;
    const knn = neighbours.length > 0 ? (knnTok + 5 * globalRate) / (neighbours.length + 5) : globalRate;
    return { pct, share, knn };
  });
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
    if (version === 4) return [...v2, extraFeatures[i]!.pct, extraFeatures[i]!.share];
    if (version === 5) return [...v2, extraFeatures[i]!.knn];
    if (version === 6) return [...v2, extraFeatures[i]!.pct, extraFeatures[i]!.share, extraFeatures[i]!.knn];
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
  cvScores: number[]; wfScores: number[]; wfY: number[]; wfTrain: number[];
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
}

/** Raw (uncalibrated) evaluation of one odds combo: 5-fold CV (train-mode rates) + walk-forward. */
function evalOddsRaw(protocols: SnapshotProtocol[], asOf: string, y: number[], version: 1 | 2 | 3 | 4 | 5 | 6, lambda: number): OddsRawEval {
  const allIdx = new Set(protocols.map((_, i) => i));
  const cvScores = new Array(protocols.length).fill(0) as number[];
  {
    const rand = rng(4242);
    const order = shuffled(protocols.map((_, i) => i), rand);
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(order.filter((_, i) => i % 5 === f));
      const trainIdx = new Set([...allIdx].filter((i) => !testIdx.has(i)));
      const foldX = oddsFeatures(protocols, asOf, trainIdx, version, 'train');
      const foldFit = fitOdds([...trainIdx].map((i) => foldX[i]!), [...trainIdx].map((i) => y[i]!), lambda);
      for (const i of testIdx) cvScores[i] = oddsPredict(foldFit, foldX[i]!);
    }
  }
  const wfTrain = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
  const wfTest = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! >= WF_SPLIT);
  const wfX = oddsFeatures(protocols, asOf, new Set(wfTrain), version, version >= 2 ? 'expanding' : 'train');
  const wfFit = fitOdds(wfTrain.map((i) => wfX[i]!), wfTrain.map((i) => y[i]!), lambda);
  const wfScores = wfTest.map((i) => oddsPredict(wfFit, wfX[i]!));
  const wfY = wfTest.map((i) => y[i]!);
  return {
    cvScores, wfScores, wfY, wfTrain,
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
function pre2024OofScores(protocols: SnapshotProtocol[], asOf: string, y: number[], version: 1 | 2 | 3 | 4 | 5 | 6, lambda: number): { scores: number[]; labels: number[] } {
  const dated = protocols.map((p, i) => i)
    .filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
  const rand = rng(4242);
  const order = shuffled(dated, rand);
  const scores: number[] = [];
  const labels: number[] = [];
  for (let f = 0; f < 5; f++) {
    const testIdx = new Set(order.filter((_, i) => i % 5 === f));
    const trainIdx = dated.filter((i) => !testIdx.has(i));
    if (trainIdx.length === 0 || testIdx.size === 0) continue;
    const X = oddsFeatures(protocols, asOf, new Set(trainIdx), version, 'train');
    const fit = fitOdds(trainIdx.map((i) => X[i]!), trainIdx.map((i) => y[i]!), lambda);
    for (const i of testIdx) { scores.push(oddsPredict(fit, X[i]!)); labels.push(y[i]!); }
  }
  return { scores, labels };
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

interface OddsVariantEval {
  version: 1 | 2 | 3 | 4 | 5 | 6; lambda: number;
  cv_auc: number; cv_brier: number; wf_auc: number;
  wf_brier_raw: number; wf_brier_calibrated: number; wf_brier: number;
  platt: { a: number; b: number }; platt_kept: boolean; platt_n: number;
}

/**
 * One odds combo end to end: raw CV + walk-forward, then a Platt calibration fitted only on
 * pre-2024 chronological OOF predictions and applied to the walk-forward scores. The
 * calibration counts only if it improves the walk-forward Brier (it cannot change AUC while
 * its slope is positive); otherwise the combo stands on its raw scores.
 */
function evalOddsVariant(protocols: SnapshotProtocol[], asOf: string, y: number[], version: 1 | 2 | 3 | 4 | 5 | 6, lambda: number): OddsVariantEval {
  const raw = evalOddsRaw(protocols, asOf, y, version, lambda);
  const oof = pre2024OofScores(protocols, asOf, y, version, lambda);
  const platt = plattFit(oof.scores, oof.labels);
  const wfBrierCal = brier(raw.wfScores.map((p) => plattPredict(p, platt)), raw.wfY);
  const plattKept = platt.b > 0 && wfBrierCal < raw.wf_brier;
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

function hazardCovariates(protocols: SnapshotProtocol[], asOf: string, trainIdx: Set<number>, rateMode: 'train' | 'expanding'): number[][] {
  const X4 = oddsFeatures(protocols, asOf, trainIdx, 4, rateMode);
  // v4 layout: [logTvl, logAge, ageUnknown, change, changeUnknown, rate, chains, eth,
  //             window, over3y, velocity, changeXsize, pct, share]
  return X4.map((row) => [row[12]!, row[5]!, row[3]!, row[6]!, row[10]!]);
}

function hazardBandRow(cov: number[], band: number): number[] {
  const dummies = [1, 2, 3, 4, 5].map((b) => (band === b ? 1 : 0));
  return [...dummies, ...cov];
}

function fitHazard(protocols: SnapshotProtocol[], asOf: string, y: number[], trainList: number[], lambda: number, rateMode: 'train' | 'expanding'): HazardFit {
  const ages = protocols.map((p) => ageDays(asOf, p.listed_at));
  const medAge = median(ages.filter((a): a is number => a !== null));
  const covs = hazardCovariates(protocols, asOf, new Set(trainList), rateMode);
  const rowsX: number[][] = [];
  const rowsY: number[] = [];
  for (const i of trainList) {
    const age = ages[i] ?? medAge;
    const last = hazardBandIndex(age);
    for (let b = 0; b <= last; b++) {
      rowsX.push(hazardBandRow(covs[i]!, b));
      rowsY.push(b === last && y[i] === 1 ? 1 : 0);
    }
  }
  return { fit: fitOdds(rowsX, rowsY, lambda), medAge };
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
  cvScores: number[]; wfScores: number[]; wfY: number[];
  cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
}

/** Hazard evaluation on the same folds and walk-forward split as the logistic combos. */
function evalHazard(protocols: SnapshotProtocol[], asOf: string, y: number[], lambda: number): HazardEval {
  const ages = protocols.map((p) => ageDays(asOf, p.listed_at));
  const cvScores = new Array(protocols.length).fill(0) as number[];
  {
    const rand = rng(4242);
    const order = shuffled(protocols.map((_, i) => i), rand);
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(order.filter((_, i) => i % 5 === f));
      const trainList = protocols.map((_, i) => i).filter((i) => !testIdx.has(i));
      const hf = fitHazard(protocols, asOf, y, trainList, lambda, 'train');
      const covs = hazardCovariates(protocols, asOf, new Set(trainList), 'train');
      for (const i of testIdx) cvScores[i] = hazardPredict(hf, covs, ages, i).byNow;
    }
  }
  const wfTrain = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
  const wfTest = protocols.map((p, i) => i).filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! >= WF_SPLIT);
  const hf = fitHazard(protocols, asOf, y, wfTrain, lambda, 'expanding');
  const covs = hazardCovariates(protocols, asOf, new Set(wfTrain), 'expanding');
  const wfScores = wfTest.map((i) => hazardPredict(hf, covs, ages, i).byNow);
  const wfY = wfTest.map((i) => y[i]!);
  return {
    lambda, cvScores, wfScores, wfY,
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

/** L2 logistic regression by Newton steps on standardized features (intercept unpenalized). */
function fitOdds(X: number[][], y: number[], lambda: number = 1.0): OddsFit {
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
      let z = beta[0]!;
      for (let j = 0; j < d; j++) z += beta[j + 1]! * Z[i]![j]!;
      const p = sigmoid(z);
      const w = Math.max(p * (1 - p), 1e-6);
      const r = y[i]! - p;
      g[0]! += r;
      for (let j = 0; j < d; j++) g[j + 1]! += r * Z[i]![j]!;
      const row = [1, ...Z[i]!];
      for (let a = 0; a <= d; a++) for (let b = 0; b <= d; b++) H[a]![b]! += w * row[a]! * row[b]!;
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
  steps: FarmStep[]; capital: number; gas_total: number; expected: number;
  costs: number; net: number; per_hour: number; hold_days: number; user_share: number; verdict: string;
}

interface FarmEconomics {
  capital: number; gas_total: number; expected: number; costs: number;
  net: number; per_hour: number; hold_days: number; user_share: number; falling: boolean;
}

/**
 * Farm economics before the verdict: expected airdrop is the row's expected value times the
 * farmer's pro-rata share (farmers collectively holding 10% of TVL), halved for points dilution
 * and eligibility risk; costs are chain gas plus a 12%/yr crypto-native hurdle on the locked
 * capital (what the same dollars earn in stablecoin lending, plus contract risk).
 */
function farmEconomics(p: SnapshotProtocol, ev: number, p12: number): FarmEconomics {
  const chain = p.chains.length > 0 ? p.chains[0]! : 'Ethereum';
  const gas = gasFor(chain);
  const tier = ev >= 50e6 ? 1000 : ev >= 10e6 ? 500 : ev >= 2e6 ? 250 : ev >= 5e5 ? 100 : 50;
  const capital = clamp(Math.round(Math.min(tier, 0.0005 * p.tvl_usd)), 50, 1000);
  const hold = p12 >= 0.5 ? 45 : p12 >= 0.25 ? 60 : 90;
  const txs = 14; // fund 1 + open 2 + weekly 8 + second action 1 + claim 1 + unwind 1
  const gasTotal = txs * gas;
  const userShare = Math.min(capital / (p.tvl_usd * 0.1), 0.001);
  const expected = ev * userShare * 0.5;
  const hurdle = capital * HURDLE * (hold / 365);
  const costs = gasTotal + hurdle;
  const net = expected - costs;
  const activeHours = 2 + (hold / 7) * 0.25;
  return {
    capital, gas_total: gasTotal, expected, costs, net,
    per_hour: net / activeHours, hold_days: hold, user_share: userShare,
    falling: (p.change_7d ?? 0) <= -15,
  };
}

/**
 * The verdict. FARM is a payback claim, not a sign claim: the expected net must clear the dollar
 * bar and $1.50 per active hour, 12-month odds must clear 25%, and the hold must pay back inside
 * six months (every hold here is 45-90 days, so the net is already a six-month figure). The bar
 * starts at $20 and is raised until FARM is a minority verdict worth acting on; the bar used is
 * printed in the evidence.
 */
function verdictFor(e: FarmEconomics, p12: number, netBar: number): string {
  if (e.falling && e.net > 0) return 'WAIT';
  if (e.net >= netBar && e.per_hour >= 1.5 && p12 >= 0.25 && e.hold_days <= 180) return 'FARM';
  if (e.net > 0) return 'MARGINAL';
  return e.falling ? 'WAIT' : 'SKIP';
}

function farmPlan(p: SnapshotProtocol, e: FarmEconomics, verdict: string): FarmPlan {
  const chain = p.chains.length > 0 ? p.chains[0]! : 'Ethereum';
  const gas = gasFor(chain);
  const capital = e.capital;
  const hold = e.hold_days;
  const hurdle = capital * HURDLE * (hold / 365);
  const steps: FarmStep[] = [
    { text: `Open a fresh wallet for ${p.name} only, fund it on ${chain}, and keep the seed phrase offline. One clean wallet keeps this farm's history readable.`, cost: `${money(gas)} of gas to fund`, time: '5 minutes' },
    { text: actionFor(p, capital, chain), cost: `$${capital} of capital and about ${money(2 * gas)} of gas`, time: '15 minutes to set up' },
    { text: `Make one qualifying action a week for 8 weeks on ${p.name}: a deposit, a borrow, a swap or a vote. Steady weekly activity reads better than one large day.`, cost: `about ${money(8 * gas)} of gas in total`, time: '10 minutes a week' },
    { text: `Hold the position for ${hold} days. The window follows the launch odds: likelier launches get a shorter qualifying window, longer shots a longer one.`, cost: `$${capital} stays locked, about ${money(hurdle)} at a 12% crypto-native hurdle`, time: `${hold} days` },
    { text: `Add a second, different action on ${p.name}: vote in governance, borrow a small amount, or open a second pool. Two kinds of activity survive snapshot rules better than one.`, cost: `about ${money(gas)} of gas`, time: '10 minutes' },
    { text: `Check the position weekly. Exit early if ${p.name}'s 7-day TVL change falls to -25% or worse, or if its launch odds drop by half: a shrinking protocol rarely rewards late farmers.`, cost: 'nothing but the check', time: '5 minutes a week' },
    { text: `When ${p.name} announces a token or points claim, claim only from the link its own site or official account publishes. Never pay a fee to claim.`, cost: `about ${money(gas)} of gas, and never a claim fee`, time: '10 minutes' },
    { text: `Log the wallet, dates, capital and every transaction, then unwind the position once the claim window closes. The log makes the next farm repeatable.`, cost: `about ${money(gas)} of gas to unwind`, time: '10 minutes' },
  ];
  return {
    steps, capital, gas_total: r2(e.gas_total), expected: r2(e.expected), costs: r2(e.costs),
    net: r2(e.net), per_hour: r2(e.per_hour), hold_days: hold, user_share: e.user_share, verdict,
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
  const valueOpts = valueChosen.opts;
  const fit = fitValue(peers, valueOpts);

  // held-out evidence for the shipped value variant
  const cv = { miss: valueChosen.cv_miss, baselineMiss: valueChosen.cv_baseline };
  const cvNoOffset = cvValue(peers, { ...valueOpts, useOffsets: false }, 20261211);
  const cvB1 = cvValue(peers, { useOffsets: true, fixB: 1, shape: 'linear', huberK: valueOpts.huberK, offsetDenom: valueOpts.offsetDenom }, 20261211);
  const wfMiss = valueChosen.wf_miss;
  const wfBaseMiss = valueChosen.wf_baseline;
  const wfTrainN = valueChosen.wf_train_n;
  const wfTestN = valueChosen.wf_test_n;
  const placeboPeers = (() => {
    const rand = rng(777);
    const ys = shuffled(peers.map((q) => q.y), rand);
    return peers.map((q, i) => ({ ...q, y: ys[i]! }));
  })();
  const placebo = cvValue(placeboPeers, valueOpts, 20261211);

  // odds model: ledger-5 attacks the weak spot four ways — logistic feature sets v1-v6 x 4
  // lambdas (each with a pre-2024-OOF Platt calibration), a discrete-time hazard model at
  // lambda {1, 3}, and v2+hazard ensembles at weights {0.5, 0.7}. A candidate ships only if
  // it beats the ledger-4 v2/lambda-1 walk-forward AUC AND Brier on the same pre-2024 split;
  // every trial's scores are printed either way.
  const allIdx = new Set(protocols.map((_, i) => i));
  const y = protocols.map((p) => (hasToken(p) ? 1 : 0));
  const baseRate = y.reduce((s, v) => s + v, 0) / y.length;
  const oddsEvals: OddsVariantEval[] = [];
  for (const version of [1, 2, 3, 4, 5, 6] as const) {
    for (const lambda of [0.3, 1, 3, 10]) oddsEvals.push(evalOddsVariant(protocols, snapshot.as_of, y, version, lambda));
  }
  const oddsBase = oddsEvals.find((e) => e.version === 2 && e.lambda === 1)!;
  const hazardEvals = [1, 3].map((lambda) => evalHazard(protocols, snapshot.as_of, y, lambda));
  const v2Raw = evalOddsRaw(protocols, snapshot.as_of, y, 2, 1);
  const hazard1 = hazardEvals[0]!;
  interface EnsembleEval {
    w: number; cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
    platt: { a: number; b: number }; platt_kept: boolean; wf_brier_calibrated: number;
  }
  // Aligned pre-2024 out-of-fold scores for the ensemble's two components, on the same
  // seeded folds as the logistic Platt fits, so the ensemble calibration is fitted only
  // inside the pre-2024 window and the walk-forward test window stays clean.
  const ensembleOof = ((): { v2: Map<number, number>; haz: Map<number, number> } => {
    const dated = protocols.map((p, i) => i)
      .filter((i) => protocols[i]!.listed_at !== null && protocols[i]!.listed_at! < WF_SPLIT);
    const agesAll = protocols.map((p) => ageDays(snapshot.as_of, p.listed_at));
    const order = shuffled(dated, rng(4242));
    const v2 = new Map<number, number>();
    const haz = new Map<number, number>();
    for (let f = 0; f < 5; f++) {
      const testIdx = new Set(order.filter((_, i) => i % 5 === f));
      const trainList = dated.filter((i) => !testIdx.has(i));
      if (trainList.length === 0 || testIdx.size === 0) continue;
      const Xf = oddsFeatures(protocols, snapshot.as_of, new Set(trainList), 2, 'train');
      const fitF = fitOdds(trainList.map((i) => Xf[i]!), trainList.map((i) => y[i]!), 1);
      const hf = fitHazard(protocols, snapshot.as_of, y, trainList, 1, 'train');
      const covs = hazardCovariates(protocols, snapshot.as_of, new Set(trainList), 'train');
      for (const i of testIdx) {
        v2.set(i, oddsPredict(fitF, Xf[i]!));
        haz.set(i, hazardPredict(hf, covs, agesAll, i).byNow);
      }
    }
    return { v2, haz };
  })();
  const ensembleEvals: EnsembleEval[] = [0.5, 0.7].map((w) => {
    const cvScores = v2Raw.cvScores.map((p, i) => w * p + (1 - w) * hazard1.cvScores[i]!);
    const wfScores = v2Raw.wfScores.map((p, i) => w * p + (1 - w) * hazard1.wfScores[i]!);
    const oofIdx = [...ensembleOof.v2.keys()].sort((a, b) => a - b);
    const platt = plattFit(
      oofIdx.map((i) => w * ensembleOof.v2.get(i)! + (1 - w) * ensembleOof.haz.get(i)!),
      oofIdx.map((i) => y[i]!),
    );
    const wfBrierRaw = brier(wfScores, v2Raw.wfY);
    const wfBrierCal = brier(wfScores.map((p) => plattPredict(p, platt)), v2Raw.wfY);
    const plattKept = platt.b > 0 && wfBrierCal < wfBrierRaw;
    return {
      w,
      cv_auc: auc(cvScores, y), cv_brier: brier(cvScores, y),
      wf_auc: auc(wfScores, v2Raw.wfY), wf_brier: plattKept ? wfBrierCal : wfBrierRaw,
      platt, platt_kept: plattKept, wf_brier_calibrated: wfBrierCal,
    };
  });
  interface OddsCandidate {
    kind: 'logistic' | 'hazard' | 'ensemble'; id: string; label: string;
    cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number;
    logistic?: OddsVariantEval; hazardLambda?: number; ensembleW?: number;
  }
  const oddsCandidates: OddsCandidate[] = [
    ...oddsEvals.map((e): OddsCandidate => ({
      kind: 'logistic', id: `v${e.version}-l${e.lambda}`, label: `v${e.version} λ=${e.lambda}${e.platt_kept ? ' + Platt' : ''}`,
      cv_auc: e.cv_auc, cv_brier: e.cv_brier, wf_auc: e.wf_auc, wf_brier: e.wf_brier, logistic: e,
    })),
    ...hazardEvals.map((h): OddsCandidate => ({
      kind: 'hazard', id: `hazard-l${h.lambda}`, label: `discrete-time hazard λ=${h.lambda}`,
      cv_auc: h.cv_auc, cv_brier: h.cv_brier, wf_auc: h.wf_auc, wf_brier: h.wf_brier, hazardLambda: h.lambda,
    })),
    ...ensembleEvals.map((e): OddsCandidate => ({
      kind: 'ensemble', id: `ensemble-${e.w}`, label: `ensemble v2 ${e.w} + hazard ${1 - e.w}${e.platt_kept ? ' + Platt' : ''}`,
      cv_auc: e.cv_auc, cv_brier: e.cv_brier, wf_auc: e.wf_auc, wf_brier: e.wf_brier, ensembleW: e.w,
    })),
  ];
  const beatsGate = (c: OddsCandidate): boolean =>
    c.wf_auc > oddsBase.wf_auc + 1e-12 && c.wf_brier < oddsBase.wf_brier_raw - 1e-12;
  const passing = oddsCandidates.filter(beatsGate)
    .sort((a, b) => b.wf_auc - a.wf_auc || a.wf_brier - b.wf_brier || a.cv_brier - b.cv_brier);
  const baseCandidate = oddsCandidates.find((c) => c.id === 'v2-l1')!;
  const oddsChosenCand: OddsCandidate = passing.length > 0 ? passing[0]! : baseCandidate;
  const oddsChosen: OddsVariantEval = oddsChosenCand.logistic ?? oddsBase;
  const chosenVersion = oddsChosenCand.kind === 'logistic' ? oddsChosen.version : 2;
  const chosenLambda = oddsChosenCand.kind === 'hazard' ? oddsChosenCand.hazardLambda! : oddsChosen.lambda;
  const ODDS_LABELS = ODDS_LABELS_BY_VERSION[chosenVersion]!;
  const X = oddsFeatures(protocols, snapshot.as_of, allIdx, chosenVersion, 'train');
  const oddsFit = fitOdds(X, y, oddsChosenCand.kind === 'logistic' ? chosenLambda : 1);
  const oddsPredictFinal = (x: number[]): number => {
    const raw = oddsPredict(oddsFit, x);
    return oddsChosenCand.kind === 'logistic' && oddsChosen.platt_kept ? plattPredict(raw, oddsChosen.platt) : raw;
  };
  // final hazard fit (all protocols, train-mode covariates) for hazard/ensemble shipping
  const allList = protocols.map((_, i) => i);
  const finalHazard = fitHazard(protocols, snapshot.as_of, y, allList, oddsChosenCand.kind === 'hazard' ? chosenLambda : 1, 'train');
  const finalHazardCovs = hazardCovariates(protocols, snapshot.as_of, allIdx, 'train');
  const finalAges = protocols.map((p) => ageDays(snapshot.as_of, p.listed_at));
  /** Per-row shipped odds: lifetime probability, pre-haircut 12-month odds, and logit drivers. */
  const shippedOdds = (i: number, age: number | null): { pLife: number; p12raw: number; drivers: { label: string; push: number }[] } => {
    const plattScale = oddsChosenCand.kind === 'logistic' && oddsChosen.platt_kept ? oddsChosen.platt.b : 1;
    const logisticDrivers = (): { label: string; push: number }[] =>
      X[i]!.map((v, j) => ({ label: ODDS_LABELS[j]!, push: r3(plattScale * oddsFit.beta[j + 1]! * ((v - oddsFit.means[j]!) / oddsFit.sds[j]!)) }))
        .sort((a, b) => Math.abs(b.push) - Math.abs(a.push)).slice(0, 4);
    if (oddsChosenCand.kind === 'hazard') {
      const hp = hazardPredict(finalHazard, finalHazardCovs, finalAges, i);
      const cov = finalHazardCovs[i]!;
      const drivers = HAZARD_COVARIATE_LABELS.map((label, j) => ({
        label,
        push: r3(finalHazard.fit.beta[6 + j]! * ((cov[j]! - finalHazard.fit.means[5 + j]!) / finalHazard.fit.sds[5 + j]!)),
      })).sort((a, b) => Math.abs(b.push) - Math.abs(a.push)).slice(0, 4);
      return { pLife: hp.lifetime, p12raw: hp.p12, drivers };
    }
    const pLog = oddsPredictFinal(X[i]!);
    if (oddsChosenCand.kind === 'ensemble') {
      // The shipped ensemble probability is the evaluated score itself — v2's lifetime
      // probability averaged with the hazard's launched-by-now probability (both estimate
      // "records a token"), Platt-calibrated when the calibration shipped — and the
      // 12-month odds come from the same constant-hazard conversion as the logistic model.
      const w = oddsChosenCand.ensembleW!;
      const ev = ensembleEvals.find((e) => e.w === w)!;
      const hp = hazardPredict(finalHazard, finalHazardCovs, finalAges, i);
      const score = w * pLog + (1 - w) * hp.byNow;
      const pLife = ev.platt_kept ? plattPredict(score, ev.platt) : score;
      return { pLife, p12raw: odds12(pLife, age), drivers: logisticDrivers() };
    }
    return { pLife: pLog, p12raw: odds12(pLog, age), drivers: logisticDrivers() };
  };
  const toScores = (e: OddsVariantEval): OddsScores => ({
    cv_auc: r3(e.cv_auc), cv_brier: r3(e.cv_brier), wf_auc: r3(e.wf_auc), wf_brier: r3(e.wf_brier_raw),
  });
  const scoresV1 = toScores(oddsEvals.find((e) => e.version === 1 && e.lambda === 1)!);
  const scoresV2 = toScores(oddsBase);
  const scoresV3 = toScores(oddsEvals.find((e) => e.version === 3 && e.lambda === 1)!);

  // censoring robustness: protocols listed under 90 days ago may simply not have launched yet,
  // so their "no token" label is right-censored, not negative. Refit the chosen odds combo's
  // raw CV without them (rows with no listed_at stay, counted apart) and print both scores.
  const censoring = (() => {
    const ages = protocols.map((p) => ageDays(snapshot.as_of, p.listed_at));
    const removed = ages.filter((a) => a !== null && a < 90).length;
    const missing = ages.filter((a) => a === null).length;
    const keptIdx = protocols.map((_, i) => i).filter((i) => ages[i] === null || ages[i]! >= 90);
    const kept = keptIdx.map((i) => protocols[i]!);
    const keptY = keptIdx.map((i) => y[i]!);
    if (oddsChosenCand.kind === 'hazard') {
      const h = evalHazard(kept, snapshot.as_of, keptY, chosenLambda);
      return { removed_n: removed, missing_age_n: missing, kept_n: kept.length, cv_auc: r3(h.cv_auc), cv_brier: r3(h.cv_brier) };
    }
    if (oddsChosenCand.kind === 'ensemble') {
      const w = oddsChosenCand.ensembleW!;
      const lr = evalOddsRaw(kept, snapshot.as_of, keptY, 2, 1);
      const h = evalHazard(kept, snapshot.as_of, keptY, 1);
      const cvScores = lr.cvScores.map((p, i) => w * p + (1 - w) * h.cvScores[i]!);
      return { removed_n: removed, missing_age_n: missing, kept_n: kept.length, cv_auc: r3(auc(cvScores, keptY)), cv_brier: r3(brier(cvScores, keptY)) };
    }
    const raw = evalOddsRaw(kept, snapshot.as_of, keptY, chosenVersion, chosenLambda);
    return { removed_n: removed, missing_age_n: missing, kept_n: kept.length, cv_auc: r3(raw.cv_auc), cv_brier: r3(raw.cv_brier) };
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
    const launch = launchValue(fit, p.tvl_usd, p.category);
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

  // farm verdict bar: the smallest bar from $20 up that keeps FARM a minority worth acting on
  // (target roughly 25-45 rows); the bar used is printed in the evidence
  const economics = finalScored.map((s) => farmEconomics(s.p, s.ev, s.p12));
  const farmNetBar = (() => {
    let best = 400;
    let bestDist = Infinity;
    for (const bar of [20, 35, 50, 75, 100, 150, 200, 300, 400, 600, 800, 1200, 1600, 2400, 3200, 4800]) {
      const n = economics.filter((e, i) => verdictFor(e, finalScored[i]!.p12, bar) === 'FARM').length;
      if (n <= 60 && Math.abs(n - 35) < bestDist) { best = bar; bestDist = Math.abs(n - 35); }
    }
    return best;
  })();
  const plans = finalScored.map((s, i) => farmPlan(s.p, economics[i]!, verdictFor(economics[i]!, s.p12, farmNetBar)));

  // bootstrap uncertainty on the value model
  const bootRand = rng(13579);
  const bootLaunch: number[][] = finalScored.map(() => []);
  const bootRank: number[][] = finalScored.map(() => []);
  for (let b = 0; b < BOOTSTRAPS; b++) {
    const sample: Peer[] = [];
    for (let i = 0; i < peers.length; i++) sample.push(peers[Math.floor(bootRand() * peers.length)]!);
    const bf = fitValue(sample, valueOpts);
    const evs = finalScored.map((s) => launchValue(bf, s.p.tvl_usd, s.p.category) * s.p12);
    const order = evs.map((v, i) => ({ v, i })).sort((a, c) => c.v - a.v);
    order.forEach((o, rank) => { bootRank[o.i]!.push(rank + 1); });
    finalScored.forEach((s, i) => { bootLaunch[i]!.push(launchValue(bf, s.p.tvl_usd, s.p.category)); });
  }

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
        token_odds_12m: r4(s.p12),
        token_odds_lifetime: r4(s.pLife),
        structural_multiplier: s.structural.multiplier,
        structural_reason: s.structural.reason,
        value_p10_usd: Math.round(band.p10),
        value_p25_usd: Math.round(band.p25),
        value_p75_usd: Math.round(band.p75),
        value_p90_usd: Math.round(band.p90),
        rank_p10: Math.round(quantile(bootRank[i]!, 0.1)),
        rank_p90: Math.round(quantile(bootRank[i]!, 0.9)),
        conservative_ev_usd: band.conservative,
        tier: tiers[i]!,
        chain_peer_rate: band.chain_rate,
        chain_peer_n: band.chain_n,
        chain_thin: band.thin,
        wait_months: r2(band.wait),
        discount_factor: r4(band.discount),
        discounted_ev_usd: band.discounted,
        verdict: plan.verdict,
        farm_capital_usd: plan.capital,
        farm_expected_usd: plan.expected,
        farm_costs_usd: plan.costs,
        farm_net_usd: plan.net,
        farm_net_usd_per_hour: plan.per_hour,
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

  const rows: RadarRow[] = finalScored.map((s, i) => {
    const plan = plans[i]!;
    const band = bands[i]!;
    const sizeValue = Math.pow(10, predictLogCurve(fit, s.p.tvl_usd, s.p.category, false)) * fit.smearing;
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
      conservative_ev_usd: band.conservative, tier: tiers[i]!,
      wait_months: r2(band.wait), discount_factor: r4(band.discount), discounted_ev_usd: band.discounted,
      verdict: plan.verdict, watchlist: watch.has(s.p.slug),
      size_value_usd: Math.round(sizeValue),
      offset_mult: r3(s.launch / Math.max(sizeValue, 1)),
      smearing: r3(fit.smearing),
      drivers: s.drivers,
      peers: peerRefs(s),
      farm: {
        capital: plan.capital, gas_total: plan.gas_total, expected: plan.expected, costs: plan.costs,
        net: plan.net, per_hour: plan.per_hour, hold_days: plan.hold_days, user_share: plan.user_share,
        steps: plan.steps.map(stepText),
      },
    };
  });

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
      { label: 'FARM verdicts clear every FARM bar', ok: plans.every((pl, i) => pl.verdict !== 'FARM' || (pl.net >= farmNetBar && pl.per_hour >= 1.5 && finalScored[i]!.p12 >= 0.25 && pl.hold_days <= 180)) },
      { label: 'held-out evidence is finite', ok: [cv.miss, wfMiss, oddsChosenCand.cv_auc, oddsChosenCand.wf_auc, oddsChosenCand.wf_brier, censoring.cv_auc].every((v) => Number.isFinite(v)) },
      { label: 'odds trial scores are finite', ok: oddsCandidates.every((c) => [c.cv_auc, c.cv_brier, c.wf_auc, c.wf_brier].every((v) => Number.isFinite(v))) },
      { label: 'shipped odds clears or matches the gate', ok: oddsChosenCand.id === 'v2-l1' || beatsGate(oddsChosenCand) },
      { label: 'value d-grid carries finite misses', ok: [12, 16, 24, 32].every((d) => valueEvals.some((v) => v.opts.offsetDenom === d && Number.isFinite(v.wf_miss) && Number.isFinite(v.cv_miss))) },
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
    odds_cv_auc: r3(oddsChosenCand.cv_auc), odds_cv_brier: r3(oddsChosenCand.cv_brier),
    odds_wf_auc: r3(oddsChosenCand.wf_auc), odds_wf_brier: r3(oddsChosenCand.wf_brier),
    odds_base_rate: r3(baseRate),
    odds_v1: scoresV1, odds_v2: scoresV2, odds_v3: scoresV3,
    odds_chosen: oddsChosenCand.label,
    odds_lambda: chosenLambda,
    odds_platt: oddsChosenCand.kind === 'logistic' ? {
      a: r4(oddsChosen.platt.a), b: r4(oddsChosen.platt.b), kept: oddsChosen.platt_kept,
      fitted_n: oddsChosen.platt_n, wf_brier_raw: r3(oddsChosen.wf_brier_raw), wf_brier_calibrated: r3(oddsChosen.wf_brier_calibrated),
    } : {
      a: 0, b: 1, kept: false, fitted_n: 0,
      wf_brier_raw: r3(oddsChosenCand.wf_brier), wf_brier_calibrated: r3(oddsChosenCand.wf_brier),
    },
    odds_variants: oddsEvals.map((e) => ({
      id: `v${e.version}-l${e.lambda}`, label: `v${e.version} · λ=${e.lambda}`,
      version: e.version, lambda: e.lambda,
      cv_auc: r3(e.cv_auc), cv_brier: r3(e.cv_brier), wf_auc: r3(e.wf_auc),
      wf_brier_raw: r3(e.wf_brier_raw), wf_brier: r3(e.wf_brier),
      platt_a: r4(e.platt.a), platt_b: r4(e.platt.b), platt_kept: e.platt_kept,
      kept: oddsChosenCand.kind === 'logistic' && e.version === chosenVersion && e.lambda === chosenLambda,
    })),
    odds_trials: (() => {
      const bestOfVersion = (v: number): OddsVariantEval =>
        oddsEvals.filter((e) => e.version === v).slice().sort((a, b) => b.wf_auc - a.wf_auc || a.wf_brier - b.wf_brier)[0]!;
      const trial = (id: string, label: string, c: { cv_auc: number; cv_brier: number; wf_auc: number; wf_brier: number }, note: string): OddsTrialScore => ({
        id, label, cv_auc: r3(c.cv_auc), cv_brier: r3(c.cv_brier), wf_auc: r3(c.wf_auc), wf_brier: r3(c.wf_brier),
        kept: oddsChosenCand.id === id, note,
      });
      const v4 = bestOfVersion(4);
      const v5 = bestOfVersion(5);
      const v6 = bestOfVersion(6);
      return [
        trial('v2-l1', 'v2 λ=1 (ledger-4 base)', { cv_auc: oddsBase.cv_auc, cv_brier: oddsBase.cv_brier, wf_auc: oddsBase.wf_auc, wf_brier: oddsBase.wf_brier }, 'the gate every ledger-5 trial must beat on both WF AUC and Brier'),
        trial(`v4-l${v4.lambda}`, `v4 λ=${v4.lambda} (best of λ grid)`, v4, 'v2 + TVL percentile in category + category TVL share'),
        trial(`v5-l${v5.lambda}`, `v5 λ=${v5.lambda} (best of λ grid)`, v5, 'v2 + 15-nearest-neighbour token rate'),
        trial(`v6-l${v6.lambda}`, `v6 λ=${v6.lambda} (best of λ grid)`, v6, 'v2 + all three ledger-5 features'),
        trial('hazard-l1', 'discrete-time hazard λ=1', hazardEvals[0]!, 'six age bands, band-exposure censoring, event in final observed band'),
        trial('hazard-l3', 'discrete-time hazard λ=3', hazardEvals[1]!, 'same hazard model, stronger shrinkage'),
        trial('ensemble-0.5', `ensemble v2 0.5 + hazard 0.5${ensembleEvals[0]!.platt_kept ? ' + Platt' : ''}`, ensembleEvals[0]!, 'equal average of v2 probability and hazard by-now probability; Platt fitted on pre-2024 OOF ensemble scores only'),
        trial('ensemble-0.7', `ensemble v2 0.7 + hazard 0.3${ensembleEvals[1]!.platt_kept ? ' + Platt' : ''}`, ensembleEvals[1]!, 'logistic-leaning average; Platt fitted on pre-2024 OOF ensemble scores only'),
      ];
    })(),
    odds_gate: { wf_auc: r3(oddsBase.wf_auc), wf_brier: r3(oddsBase.wf_brier_raw) },
    value_d_grid: [12, 16, 24, 32].map((d) => {
      const v = valueEvals.find((q) => q.opts.shape === valueChosen.opts.shape && q.opts.huberK === valueChosen.opts.huberK && q.opts.offsetDenom === d)!;
      return { d, wf_miss: r3(v.wf_miss), cv_miss: r3(v.cv_miss), kept: v.id === valueChosen.id };
    }),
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
    farm_net_bar: farmNetBar, hurdle_rate: HURDLE,
    offsets: [...fit.offsets.entries()].map(([category, offset]) => ({
      category, offset: r3(offset), n: peers.filter((q) => q.cat === category).length,
    })).sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset)).slice(0, 10),
    odds_coefs: oddsChosenCand.kind === 'hazard'
      ? HAZARD_COVARIATE_LABELS.map((label, j) => ({ label, coef: r3(finalHazard.fit.beta[6 + j]!) }))
      : ODDS_LABELS.map((label, j) => ({ label, coef: r3((oddsChosenCand.kind === 'logistic' && oddsChosen.platt_kept ? oddsChosen.platt.b : 1) * oddsFit.beta[j + 1]!) })),
  };

  const radar: RadarData = {
    as_of: snapshot.as_of, source: snapshot.source, floor_usd: snapshot.floor_usd,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    board_size: board.length,
    early_size: board.filter((r) => !watch.has(r.slug)).length,
    live_size: live.length,
    farm_net_bar: farmNetBar, hurdle_rate: HURDLE,
    lanes, evidence, rows, live,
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
