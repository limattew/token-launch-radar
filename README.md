# Launch Ledger — pre-token launch radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

An entry for make.fun's **Build the best token launch radar** bounty. It reads the sealed
DefiLlama snapshot (758 protocols, 2026-11-14) and ranks every plausible pre-token protocol by
**expected launch value**: what its token would be worth if it launched, times the odds it
launches within 12 months. Each row carries a costed farm plan and a verdict.

**758 protocols accounted · walk-forward value miss ×1.959 (naive ×4.895) · launch-odds AUC
0.831 CV / 0.698 walk-forward, Brier 0.231 · 59/59 runtime self-checks passed · every term
fitted and held-out tested.**

## The model (ledger-9)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded
and deterministic, no network. Two runs over the same snapshot produce byte-identical output.

- **Launch value.** `log10(mcap) = 3.24 + 0.49·log10(TVL) + category offset`, Huber-robust fit
  on the 119 live-token peers, category offsets shrunk `n/(n+32)`, blended with a
  peer-neighbour estimate (nearest live tokens by size and category). Held out, the blend
  misses by **×1.959** walk-forward (train pre-2024) against ×2.233 for the curve alone and
  ×4.895 for a naive TVL×median-ratio baseline; 5-fold CV reads ×3.793. Forty curve variants,
  peer-distance trials and a P80 value cap were all trialled against pre-registered gates —
  the cap was rejected, so the P80 prints as a reference line on each row instead. The
  dashboard prints every trial, kept or rejected.
- **Launch odds.** A logistic + discrete-hazard ensemble over size, age, TVL momentum,
  category token rate and **family features**: whether a sibling brand already trades a
  token, the family token rate, its largest market cap and the sibling count. Family terms
  are the lever — CV AUC rises 0.760 → **0.831**, walk-forward AUC 0.635 → **0.698** with
  Brier 0.231, and a shuffled-family placebo fails its gate. Odds are capped at 90% and carry
  a structural haircut where a category's own record warrants one (Risk Curators, 12.8% token
  rate over 39 protocols, get odds ×0.5).
- **Ranking.** Expected value = launch value × 12-month odds. 200 bootstrap refits give each
  row a value band, a rank band and Top-10/25/50 frequencies; the leader's band is
  $12.0M–$44.4M around a $25.8M launch value. Beside expected value the board prints a
  conservative EV (p10 launch value × odds) and a time-discounted EV (median wait under the
  hazard, priced at 12%/yr). Rows overlapping the leader are badged Tier 1 (21 rows, tight
  band) and Tier 2 (25 more, wide band). Top-25 overlap across refits is 20.42/25.
- **Accounting.** All 758 protocols sit in exactly one lane: 186 ranked (40 watchlist, 34
  off-list ≥$50M TVL, 112 early $10–50M), 416 live-token listed apart, 156 set aside (50
  structural wrapped/bridged products, 42 centralised exchanges, 11 versioned duplicates, 53
  below the $10M ranking floor). The largest set-asides — Bybit, Bitfinex, Robinhood, WBTC —
  are named on the board; wrapped products of tokens that already trade are never ranked.
- **Farm verdicts.** Every row is priced on one standard deployment: $7,500 locked for 12
  weeks, gas for 18 transactions on its own chain, 5%/yr carry, 5 active hours, an expected
  airdrop of 10% of expected value shared pro-rata and halved for dilution. **FARM** (22
  rows) clears a $50/h net wage bar after costs; **MARGINAL** (101) prints its numeric path
  to the bar — wage gap, required uplift, hours cut, blockers; **WAIT** (11) flags a TVL
  slide of 15% or more in 7 days; **SKIP** (52) does not cover its costs. The five lowest
  net wages are named as NEVER FARM. Eight costed steps per protocol cover wallet setup,
  qualifying actions, weekly checks, an exit rule and claiming.
- **Integrity.** Dataset and build sha256 hashes print on the board, every row's expected
  value re-derives from its printed launch value and odds (186/186), and 59 runtime
  self-checks — lane accounting, watchlist coverage, sort order, farm-step shapes, odds and
  band bounds, wage-bar compliance, trial gates — pass before any board is written. The
  What-if panel re-ranks the board live under different allocation, FDV and carry
  assumptions.

Leader: **Bittensor dTAO**, expected value $23.2M (launch value $25.8M × 90% odds — a sibling
brand already trades), verdict MARGINAL. Runner-up Veda sits at $23.1M; the top of the board
is genuinely contested, and the rank bands say so.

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
