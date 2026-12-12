# Launch Ledger — pre-token launch radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

An entry for make.fun's **Build the best token launch radar** bounty. It reads the sealed
DefiLlama snapshot (758 protocols, 2026-11-14) and ranks every plausible pre-token protocol by
**expected launch value** — launch value × 12-month launch odds — with a costed farm plan and
verdict per row.

**758 protocols accounted · walk-forward value miss ×1.959 (naive ×4.895) · launch-odds AUC
0.698 walk-forward · 59/59 runtime self-checks passed.**

## Results — top 10 by expected value

The board leader is **Bittensor dTAO** at **$23.2M expected value** — a $25.8M launch value
times 90% launch odds, because a sibling brand already trades. Its bootstrap value band runs
$12.0M–$44.4M (p10–p90, ×3.7). Runner-up Veda sits at $23.1M on a bigger launch value and
longer odds; the top of the board is genuinely contested, and the rank bands say so. Two of
the top 10 clear the farm wage bar outright (R25, Valos).

| # | Protocol | Launch value | Odds 12m | Expected value | Verdict |
|---|---|---|---|---|---|
| 1 | Bittensor dTAO | $25.8M | 90% | **$23.2M** | MARGINAL |
| 2 | Veda | $49.6M | 46% | **$23.1M** | SKIP |
| 3 | Sentora Curator | $70.7M | 31% | **$21.7M** | SKIP |
| 4 | R25 | $22.6M | 84% | **$18.9M** | FARM |
| 5 | Steakhouse Financial | $70.7M | 24% | **$17.2M** | SKIP |
| 6 | Defi Saver Asset Management | $20.6M | 80% | **$16.4M** | WAIT |
| 7 | USDD | $31.8M | 50% | **$16.0M** | SKIP |
| 8 | Forward Industries SOL | $17.8M | 88% | **$15.6M** | MARGINAL |
| 9 | Valos | $18.3M | 81% | **$14.7M** | FARM |
| 10 | OnRe | $26.9M | 54% | **$14.5M** | MARGINAL |

## The model (ledger-9)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded,
deterministic, no network; two runs produce byte-identical output.

- **Launch value.** `log10(mcap) = 3.24 + 0.49·log10(TVL) + category offset`, Huber-robust fit
  on the 119 live-token peers, category offsets shrunk `n/(n+32)`, blended with a
  peer-neighbour estimate (nearest live tokens by size and category). Held out, the blend
  misses by **×1.959** walk-forward (train pre-2024) against ×2.233 curve-only and ×4.895 for
  a naive TVL×median-ratio baseline; 5-fold CV reads ×3.793. Forty curve variants and a P80
  value cap were trialled against pre-registered gates — the cap was rejected, so the P80
  prints as a reference line instead. The dashboard prints every trial.
- **Launch odds.** A logistic + discrete-hazard ensemble over size, age, momentum, category
  token rate and **family features** (a sibling brand already trading, family token rate,
  largest sibling mcap, sibling count). Family terms are the lever — CV AUC 0.760 → **0.831**,
  walk-forward 0.635 → **0.698** (Brier 0.231); a shuffled-family placebo fails. Odds cap at
  90%, with a structural haircut where a category's record warrants one (Risk Curators, 12.8%
  token rate over 39, get odds ×0.5).
- **Ranking.** Expected value = launch value × 12-month odds. 200 bootstrap refits give each
  row a value band (leader: $12.0M–$44.4M, p10–p90, ×3.7), a rank band and Top-10/25/50
  frequencies. The board also prints a conservative EV (p10 launch value × odds) and a
  time-discounted EV (median wait, 12%/yr). Rows overlapping the leader are badged Tier 1
  (21 rows) and Tier 2 (25 more); Top-25 overlap across refits is 20.42/25.
- **Accounting.** All 758 protocols sit in exactly one lane: 186 ranked (40 watchlist, 34
  off-list ≥$50M TVL, 112 early $10–50M), 416 live-token listed apart, 156 set aside (50
  structural wrapped/bridged products, 42 centralised exchanges, 11 versioned duplicates, 53
  below the $10M floor). The largest set-asides — Bybit, Bitfinex, Robinhood, WBTC — are named
  on the board; wrapped products of live tokens are never ranked.
- **Farm verdicts.** Every row is priced on one standard deployment: $7,500 locked for 12
  weeks, gas for 18 transactions on its own chain, 5%/yr carry, 5 active hours, an expected
  airdrop of 10% of expected value shared pro-rata and halved for dilution. **FARM** (22)
  clears a $50/h net wage bar; **MARGINAL** (101) prints its numeric path to the bar;
  **WAIT** (11) flags a 7-day TVL slide of 15%+; **SKIP** (52) does not cover costs. The five
  lowest net wages are named NEVER FARM. Eight costed steps per protocol cover setup,
  qualifying actions, weekly checks, exit and claiming.
- **Integrity.** Dataset and build sha256 hashes print on the board, every row's EV
  re-derives from its printed launch value and odds (186/186), and 59 runtime self-checks —
  accounting, coverage, sort order, farm shapes, odds/band bounds, wage bar, trial gates —
  pass before any board is written. The What-if panel re-ranks live under different
  allocation, FDV and carry assumptions.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

Writes `out/board.json`, `out/data.js`, `out/dossier.json`, and copies of `dashboard/` and
`screenshots/`. Open `out/dashboard/index.html` to read the board; it needs no network.

## Layout

- `main.ts` — entry point: reads the snapshot, scores the board, writes the outputs.
- `lib/model.ts` — the fitted models, held-out evidence, farm plans and board assembly.
- `vendor/makefun-board.ts` — the kit's dossier library, unchanged.
- `dashboard/` — the static evidence-first dashboard (`index.html`, `app.css`, `app.js`).
- `screenshots/` — the board, a detail view and a filtered view.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
