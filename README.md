# Launch Ledger — pre-token launch radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

**DATA INTEGRITY** · model ledger-6 · snapshot 2026-11-14 · validation 29/29 runtime
self-checks (lane accounting, watchlist coverage, sort order, farm-step shapes, odds/band
bounds, FARM-bar compliance, finite trial scores, shipped-odds gate, action labels) ·
dataset/build sha256 computed at runtime, re-verified through a JSON round-trip, and printed
on the dashboard cover and in board.json notes.

An entry for make.fun's **Build the best token launch radar** bounty ($1,325 in USDC).
**Launch Ledger** is a pre-token launch radar for DeFi airdrop farmers: it reads the sealed
DefiLlama snapshot (758 protocols, 2026-11-14) and ranks every plausible pre-token protocol by

**Score = token propensity (12-month planning window) × conditional median market cap**

The propensity label is token presence at the snapshot (mcap, gecko_id or symbol recorded);
the snapshot carries no launch dates, so the 12-month figure is a planning-window propensity,
not a probability validated against realized 12-month launches — the walk-forward/CV scores
below validate snapshot-token classification. The score is a probability-weighted median
score (propensity × conditional median launch value at the median-optimal ×1.0 scale), not a
strict expected market cap; a mean-targeted Duan scale (×2.82) is an aggregate
retransformation difference, not a per-protocol multiplier.

then turns each row into a costed farm plan — capital, gas, hold window, exit rule, expected
net after a 12%/yr hurdle — with a farmer action: **Participate / Explore / Monitor /
Deprioritize**. EV prices the token, not your share of it; the farm economics (pro-rata
sharing among farmers holding 10% of TVL, halved for dilution, hurdle on locked capital) sit
between EV and any dollar you might actually see, and every assumption is adjustable in the
dashboard's What-if panel.

**758 protocols accounted · 12-month planning window (propensity, not validated 12-month
outcomes) · walk-forward value miss ×2.032 (naive ×4.895) · walk-forward odds AUC 0.647 /
Brier 0.226 · 119 value peers, pre-2024 walk-forward · 29/29 runtime self-checks passed ·
every term fitted and held-out tested.**

## Case study — Bittensor dTAO, ranked #1

Bittensor dTAO is a Dexs protocol with $376.0M TVL, 56 days old, at the 93rd percentile of TVL
within its category. The size curve prices it at $30.1M; its category offset (×1.03) lifts
that to $30.9M, and local peers — kernel-weighted Dexs and same-chain launches with effective
sample 27.4 — price it lower, at $22.5M; the blend (α=0.58) gives a conditional launch value
of $25.7M. The odds model reads a 64% snapshot-token propensity score, mapped to an 87%
12-month planning-window propensity; Score = 0.87 × $25.7M = **$22.5M**, or $21.6M after
discounting the ~4-month median wait.
The farm plan at $500 capital expects $149 of airdrop against $14 of costs — net $135, below
the $200 Participate bar, so the action reads **Explore**: worth a position, not yet worth
concentrating. Uncertainty is the honest caveat: only 2 chain peers back the chain evidence
(thin-chain flag, band widened), the p10–p90 launch band spans $11.4M–$47.3M, and the
12-month propensity exceeds the lifetime score because the constant-hazard conversion
annualizes over a half-year floor for very young protocols — read 87% as "high near-term
propensity", not a literal ordering. Its rank band is 1–8: it leads, but 15 other rows are
statistically tied with it at Tier 1.

## The model (ledger-6)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded
and deterministic, no network. A term ships only with held-out evidence printed beside it;
the shipping criterion throughout is the pre-2024 walk-forward split (train on protocols
listed before 2024, test on 2024+), with 5-fold CV disclosed alongside.

- **Launch value.** `log10(mcap) = 3.24 + 0.49·log10(TVL) + category offset`, Huber-robust fit
  on the 119 value peers (of the 416 live-token protocols, 119 carry mcap>0 and TVL>0 and are
  non-CEX), offsets shrunk `n/(n+32)` (ledger-5's 40-variant grid: WF
  ×2.233, CV ×3.341; d-grid WF d=12 ×2.241, d=16 ×2.238, d=24 ×2.235, d=32 ×2.233; piecewise
  ×2.623, quadratic ×2.340, category slopes ×2.485, Huber k=2 ×2.349 all rejected; ablations:
  no offsets ×3.526, slope forced to 1 ×5.015, shuffled-mcap placebo ×3.744; naive TVL×ratio
  ×4.895 WF / ×4.882 CV). ledger-6 sets the retransformation scale by the same blind-miss
  metric — the scale shift belongs inside the median factor error. Scored that way the fitted
  Duan smearing factor (×2.822) *hurts* walk-forward (×3.256), category-conditional Duan
  (shrunk `n/(n+10)`) reaches ×3.150, fixed ×1.5 ×2.641, fixed ×2.0 ×3.300 — so **no smearing
  (×1.0) ships**: the point estimate targets the median-optimal scale, and every EV and farm
  figure inherits that conservative scale (a mean-targeted Duan estimate would read ~×2.8
  higher; the dashboard's limitations panel states the trade). A local peer ensemble then
  blends in: kernel-weighted median of peer log-mcaps with distance
  `|ΔlogTVL| + category mismatch + 0.5·chain Jaccard distance`, blended at
  `α = n_eff/(n_eff+k)`, `n_eff = (Σw)²/Σw²`, peers drawn from the training side only. At
  h=0.3, k=20 the walk-forward miss falls to **×2.032** (peer-only ×2.638; 16 blends scored,
  the frontier: h=0.3·k=10 ×2.166, h=0.5·k=20 ×2.277, h=0.5·k=10 ×2.378). The blend's CV
  (×3.949) is worse than the curve's (×3.341) — locality helps forward in time and hurts
  random folds; walk-forward ships, the CV regression is disclosed.
- **Launch odds.** The weak spot: CV AUC (0.725) sits well above walk-forward AUC (0.644), the
  signature of time drift. The odds models fit on all 758 protocols; the label is token
  presence at the snapshot (mcap, gecko_id or symbol recorded), and with no launch dates the
  walk-forward/CV scores validate snapshot-token classification, not realized 12-month
  launches. ledger-5's shipped ensemble averages a v2 logistic (size, age with
  a 180–730-day window and an over-3y flag, TVL velocity, recent change and its interaction
  with size, category token rate, chain count, Ethereum presence) with a discrete-time hazard
  model over six age bands — band-exposure censoring, event assigned to the final observed
  band because launch dates are unobserved — Platt-calibrated on pre-2024 out-of-fold scores
  (WF 0.644 / 0.226; v2 alone 0.642 / 0.239, hazard alone 0.630 / 0.397). Platt (a,b) is
  fitted only on pre-2024 out-of-fold ensemble scores (n=172); no 2024+ label enters the fit,
  and the calibration is kept under a train-only OOF Brier criterion. ledger-6 runs 12
  trials against that gate, shipping only a trial that beats it on both AUC and Brier:
  time-decay training weights (half-life 12/18/24/36/48 months from `listed_at` to the
  prediction point, applied to both ensemble halves) and a v7 logistic adding a
  Beta-Binomial-smoothed chain-ecosystem launch rate (primary-chain token rate counting only
  protocols listed before the row). The 18-month decay trial is non-inferior to the ledger-5
  gate: ΔAUC +0.003 (0.644→0.647), within noise and not statistically established; WF Brier
  unchanged at 0.226 (raw pre-Platt 0.264→0.246 at 12mo compresses after calibration). It
  ships under the pre-set both-scores gate, not on a demonstrated improvement: the
  **18-month v2 ensemble ships at WF 0.647 / 0.226** (CV 0.724 / 0.213; 24/36-month trials
  reach Brier 0.225 at AUC 0.646 — disclosed, not cherry-picked away). The chain rate repeats
  the ledger-5 pattern — best CV on the page (0.738) but no walk-forward gain (≤0.644) — and
  is rejected. Rolling-cohort diagnostics for the shipped model: pre-2022 AUC 0.667 (n=15,
  12 pos / 3 neg), 2022 0.762 (72, 56/16), 2023 0.559 (85, 67/18), 2024 0.613 (150, 77/73),
  2025 0.539 (180, 70/110), 2026 0.729 (143, 45/98) — propensity is regime-dependent; the
  pre-2022 cohort (n=15) is unstable, and small-sample noise, cohort composition and
  selection effects can each move its AUC, while the 2023/2025 low AUCs may reflect regime
  drift, composition, or label censoring rather than a single cause; decay weights are a
  partial answer, not a cure. Base rate 0.549. Ensemble score → 12-month propensity
  (constant-hazard planning-window map, capped 95%), then a structural haircut from the
  snapshot's own category peer rates (Risk Curators, 12.8% over 39 protocols, ×0.5; the
  Bitcoin-only check does not trigger at 22.2%). Censoring robustness: dropping the 53
  protocols listed under 90 days ago gives CV AUC 0.718 / Brier 0.216.
- **Ranking & uncertainty.** Score = conditional median launch value × 12-month propensity
  (a probability-weighted median score, not a strict expected market cap). 200 seeded
  bootstrap refits (curve and peer blend refit per resample) give each row a value band and a
  rank band. Beside the score the board prints conservative EV (p10 launch value × propensity)
  and EV after time discount (median wait under the constant hazard, 3–60 months, 12%/yr);
  leader overlap is badged in two tiers — Tier 1 for the 16 rows (including #1) whose tighter
  p25–p75 EV interval overlaps the leader's, Tier 2 for 31 more that overlap only on the
  wider p10–p90 interval. Each detail view is structured as Probability breakdown / Valuation
  breakdown (propensity × median value = score, discounted EV) / Why this protocol — evidence
  (category TVL
  percentile, chain peer rate vs base rate, age window, thin-chain flag, strongest driver,
  key uncertainty) / Uncertainty. The 40 rows with fewer than 5 chain peers get their value
  band widened ×1.5 in log space. 29/29 runtime self-checks (lane accounting, watchlist
  coverage, sort order, farm-step shapes, odds/band bounds, FARM-bar compliance, finite
  smearing/peer/trial/cohort scores, the shipped-odds gate, action labels) pass before any
  board is written.
- **Accounting.** All 758 protocols sit in exactly one lane: 186 ranked, 416 live-token, 156
  set aside (50 structural wrapped/bridged products, 42 CEX, 11 versioned pools, 53 below the
  $10M ranking floor). Wrapped and bridged products of tokens that already trade are never
  ranked.
- **Farm plans.** Eight costed steps per protocol from its own fields: capital tiered by
  expected value and capped at 0.05% of TVL, chain gas, a hold window set by the propensity, a
  weekly exit rule, and economics against a 12%/yr crypto-native hurdle (stablecoin lending
  yield plus contract risk). FARM requires expected net ≥ $200 and ≥ $1.50/active hour inside
  a six-month hold (31 of 186 rows; the bar is raised from $20 until FARM is a minority
  verdict — on the median-optimal scale the bar lands at $200); verdicts: FARM 31 / MARGINAL
  122 / WAIT 11 / SKIP 22, with actions Participate 31 / Explore 122 / Monitor 11 /
  Deprioritize 22. The dashboard carries a limitations panel: survivor-peer bias,
  cross-sectional odds with censoring, median-scaled values, young-protocol odds conversion,
  frozen snapshot.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

Writes `out/board.json` (the ranked board), `out/data.js`, copies `dashboard/` and
`screenshots/`, and writes `out/dossier.json` with the vendored make.fun library. Open
`out/dashboard/index.html` in a browser to read the board; it needs no network.

## Layout

- `main.ts` — entry point: reads the snapshot, scores the board, writes the outputs.
- `lib/model.ts` — the fitted models, held-out evidence, farm plans and board assembly.
- `vendor/makefun-board.ts` — the kit's dossier library, unchanged.
- `dashboard/` — the static evidence-first dashboard (`index.html`, `app.css`, `app.js`).
- `screenshots/` — the board, a detail view and a filtered view.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
