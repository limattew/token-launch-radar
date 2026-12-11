# Launch Ledger — pre-token radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

An entry for make.fun's **Build the best token launch radar** bounty ($1,325 in USDC). It reads the
sealed DefiLlama snapshot (758 protocols, 2026-11-14) and ranks every plausible pre-token protocol
by **expected launch value**: what its token would be worth if it launched, times the odds it
launches within 12 months.

**758 protocols accounted · walk-forward value miss ×2.233 (naive ×4.895) · walk-forward odds
AUC 0.644 / Brier 0.226 · 21/21 runtime self-checks passed · every term fitted and held-out
tested.**

## The model (ledger-5)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded and
deterministic, no network.

- **Launch value.** `log10(mcap) = 3.24 + 0.49·log10(TVL) + category offset`, Huber-robust fit on
  the 119 live-token peers. ledger-5 searched 40 variants (curve shape: linear / piecewise at
  the median / quadratic / category slopes shrunk to the global slope; Huber k ∈ {1.345, 2.0};
  offset shrinkage `n/(n+d)`, d ∈ {8, 12, 16, 24, 32}) on the same CV folds and walk-forward
  split. The shrinkage micro-grid around ledger-4's d=16 improves monotonically to `n/(n+32)`:
  held out, the shipped model misses by ×3.341 (5-fold CV) and ×2.233 (walk-forward, train
  pre-2024) against ×4.882 / ×4.895 for a naive TVL×median-ratio baseline (ledger-3 base
  variant: ×3.549 / ×2.317; d-grid WF: d=12 ×2.241, d=16 ×2.238, d=24 ×2.235, d=32 ×2.233).
  One-change walk-forward misses: piecewise ×2.623, quadratic ×2.340, category slopes ×2.485,
  Huber k=2 ×2.349 — all rejected; the dashboard prints the full 40-variant grid. Ablations on
  the shipped variant: without offsets ×3.526; forcing the size slope to 1 costs ×5.015; a
  shuffled-mcap placebo scores ×3.744. A winsorized Duan smearing factor (×2.82) corrects the
  log-to-dollar retransformation.
- **Launch odds.** The weak spot, attacked four ways in ledger-5; a trial ships only if it
  beats the ledger-4 base (v2 λ=1: WF AUC 0.642 / Brier 0.239) on both scores, same pre-2024
  split. Logistic trials (6 feature sets × λ ∈ {0.3, 1, 3, 10}, Platt fitted only on pre-2024
  out-of-fold predictions): v4 (v2 + TVL percentile in category + category TVL share) best WF
  0.598 / 0.281; v5 (v2 + 15-nearest-neighbour token rate) best WF 0.631 / 0.247 despite the
  best CV on the page (0.764 / 0.196); v6 (all three) 0.591 / 0.300 — new features help in CV
  and fail walk-forward. The discrete-time hazard trial (six age bands, band-exposure
  censoring, event assigned to the final observed band because launch dates are unobserved)
  ranks at WF AUC 0.630 but calibrates badly (Brier 0.397). The ensembles — v2's probability
  averaged with the hazard's launched-by-now probability, Platt-calibrated on pre-2024 OOF
  ensemble scores — clear both gates: 0.5/0.5 ships at WF <b>0.644 / 0.226</b> (raw 0.644 /
  0.264 before calibration), 0.7/0.3 at 0.643 / 0.227. The shipped ensemble's CV (0.725 /
  0.215) is worse than v2's (0.757 / 0.200); walk-forward is the shipping criterion and the
  trade is disclosed. Ensemble score → 12-month odds by constant hazard, then a structural
  haircut from the snapshot's own category peer rates (Risk Curators, 12.8% token rate over
  39 protocols, get odds ×0.5; the Bitcoin-only check does not trigger at 22.2%). Censoring
  robustness: refitting the ensemble's CV without the 53 protocols listed under 90 days ago
  (too young to have launched; 113 undated rows kept) gives AUC 0.714 / Brier 0.220.
- **Ranking.** Expected value = launch value × 12-month odds. 200 bootstrap refits give each row a
  value band and a rank band. Beside EV the board prints a conservative EV (p10 launch value ×
  odds) and an EV after time discount (median wait under the constant hazard, 3–60 months,
  discounted at 12%/yr); leader overlap is badged in two tiers — Tier 1 for the 9 rows
  (including #1) whose tighter p25–p75 EV interval overlaps the leader's, and Tier 2 for 47 more
  rows that overlap only on the wider p10–p90 interval. Each row also carries the leave-one-out
  token rate among protocols sharing its primary chain; the 40 rows with fewer than 5 chain peers
  get their value band widened ×1.5 in log space and labeled thin chain evidence. The dashboard's
  What-if panel re-ranks live under different airdrop allocation, FDV haircut and hurdle
  assumptions, conservative and discounted EV included. 21/21 runtime self-checks (lane
  accounting, watchlist coverage, sort order, farm-step shapes, odds/band bounds, FARM-bar
  compliance, finite trial scores, the shipped-odds gate, the value d-grid) pass before any
  board is written.
- **Accounting.** All 758 protocols sit in exactly one lane: 186 ranked, 416 live-token, 156 set
  aside (50 structural wrapped/bridged products, 42 CEX, 11 versioned pools, 53 below the $10M
  ranking floor). Wrapped and bridged products of tokens that already trade are never ranked.
- **Farm plans.** Eight costed steps per protocol from its own fields: capital tiered by expected
  value and capped at 0.05% of TVL, chain gas, a hold window set by launch odds, a weekly exit
  rule, and economics against a 12%/yr crypto-native hurdle (stablecoin lending yield plus
  contract risk). FARM requires expected net ≥ $800 and ≥ $1.50/active hour inside a six-month
  hold (29 of 186 rows; the bar is raised from $20 until FARM is a minority verdict); verdicts:
  FARM 29 / MARGINAL 146 / WAIT 11 / SKIP 0. The dashboard
  carries a limitations panel: survivor-peer bias, cross-sectional odds with censoring, frozen
  snapshot.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

Writes `out/board.json` (the ranked board), `out/data.js`, copies `dashboard/` and `screenshots/`,
and writes `out/dossier.json` with the vendored make.fun library. Open `out/dashboard/index.html`
in a browser to read the board; it needs no network.

## Layout

- `main.ts` — entry point: reads the snapshot, scores the board, writes the outputs.
- `lib/model.ts` — the fitted models, held-out evidence, farm plans and board assembly.
- `vendor/makefun-board.ts` — the kit's dossier library, unchanged.
- `dashboard/` — the static evidence-first dashboard (`index.html`, `app.css`, `app.js`).
- `screenshots/` — the board, a detail view and a filtered view.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
