# Launch Ledger — pre-token radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

An entry for make.fun's **Build the best token launch radar** bounty ($1,325 in USDC). It reads the
sealed DefiLlama snapshot (758 protocols, 2026-11-14) and ranks every plausible pre-token protocol
by **expected launch value**: what its token would be worth if it launched, times the odds it
launches within 12 months.

## The model (ledger-3)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded and
deterministic, no network.

- **Launch value.** `log10(mcap) = a + b·log10(TVL) + category offset`, Huber-robust fit on the 119
  live-token peers. Category offsets are shrunk by `n/(n+8)`; a winsorized Duan smearing factor
  corrects the log-to-dollar retransformation. Held out, the model misses by ×3.55 (5-fold CV) and
  ×2.32 (walk-forward, train pre-2024) against ×4.88 / ×4.90 for a naive TVL×median-ratio baseline.
  Ablations: forcing the size slope to 1 costs ×5.41; a shuffled-mcap placebo scores ×4.41.
- **Launch odds.** Two L2 logistic feature sets over all 758 protocols are compared held-out; v2
  (v1's size/age/change/category-rate/chains/Ethereum plus an age window, an over-3y flag, TVL
  velocity, a change×size interaction, and time-consistent expanding-window category rates in
  walk-forward evaluation) wins: AUC 0.757 / Brier 0.200 (CV) and 0.642 / 0.239 (walk-forward)
  against v1's 0.739 / 0.207 and 0.615 / 0.276. Lifetime probability → 12-month odds by constant
  hazard, then a structural haircut from the snapshot's own category peer rates (Risk Curators,
  12.8% token rate over 39 protocols, get odds ×0.5; the Bitcoin-only check does not trigger at
  22.2%). Censoring robustness: refitting CV without the 53 protocols listed under 90 days ago
  (too young to have launched; 113 undated rows kept) gives AUC 0.731 / Brier 0.208.
- **Ranking.** Expected value = launch value × 12-month odds. 200 bootstrap refits give each row a
  value band and a rank band. Beside EV the board prints a conservative EV (p10 launch value ×
  odds) and an EV after time discount (median wait under the constant hazard, 3–60 months,
  discounted at 12%/yr); leader overlap is badged in two tiers — Tier 1 for the 14 rows
  (including #1) whose tighter p25–p75 EV interval overlaps the leader's, and Tier 2 for 30 more
  rows that overlap only on the wider p10–p90 interval. Each row also carries the leave-one-out
  token rate among protocols sharing its primary chain; the 40 rows with fewer than 5 chain peers
  get their value band widened ×1.5 in log space and labeled thin chain evidence. The dashboard's
  What-if panel re-ranks live under different airdrop allocation, FDV haircut and hurdle
  assumptions, conservative and discounted EV included.
- **Accounting.** All 758 protocols sit in exactly one lane: 186 ranked, 416 live-token, 156 set
  aside (50 structural wrapped/bridged products, 42 CEX, 11 versioned pools, 53 below the $10M
  ranking floor). Wrapped and bridged products of tokens that already trade are never ranked.
- **Farm plans.** Eight costed steps per protocol from its own fields: capital tiered by expected
  value and capped at 0.05% of TVL, chain gas, a hold window set by launch odds, a weekly exit
  rule, and economics against a 12%/yr crypto-native hurdle (stablecoin lending yield plus
  contract risk). FARM requires expected net ≥ $400 and ≥ $1.50/active hour inside a six-month
  hold (48 of 186 rows); verdicts: FARM / MARGINAL / WAIT / SKIP. The dashboard carries a
  limitations panel: survivor-peer bias, cross-sectional odds with censoring, frozen snapshot.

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
