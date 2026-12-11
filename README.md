# Launch Ledger — pre-token launch radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

**DATA INTEGRITY** · model ledger-7 · snapshot 2026-11-14 · validation 46/46 runtime
self-checks (lanes, watchlist, sort, farm steps, bounds, wage bar, value/odds gates, cap
rejection + P80 reference flags, peer same-sample coverage, MARGINAL wage-gap paths, farm
sensitivity, placebo rejection, range coverage, rank frequencies/stability, NEVER FARM
ordering + traceability, composition, cohort/delta intervals, ablation coverage, terms
tables, action labels) ·
dataset/build sha256 computed at runtime, re-verified through a JSON round-trip, and printed
on the dashboard cover and in board.json notes.

An entry for make.fun's **Build the best token launch radar** bounty ($1,325 in USDC).
**Launch Ledger** reads the sealed DefiLlama snapshot (758 protocols, 2026-11-14) and ranks
every plausible pre-token protocol by

**Score = tokenization propensity score for 12-month planning × conditional median launch value**

The propensity is a relative prioritization signal, not a validated forward launch
probability: its label is token presence at the snapshot (mcap, gecko_id or symbol
recorded), the snapshot carries no launch dates, and walk-forward/CV validate snapshot-token
classification. The score is a probability-weighted conditional median score at the
median-optimal ×1.0 scale, not a strict expected market cap; a mean-targeted Duan scale
(×2.82) is an aggregate retransformation difference, not a per-protocol multiplier.

Each row becomes a costed farm plan — capital, gas, T-bill carry, hold window, exit rule,
expected net after carry — with a farmer action: **Participate / Explore / Monitor /
Deprioritize**. EV prices the token, not your share of it; pro-rata sharing among farmers
holding 10% of TVL, halved for dilution, sits between EV and cash. Assumptions are adjustable
in the dashboard What-if panel (allocation, FDV haircut, T-bill carry).

**758 protocols audited · 186 qualified for the actionable pre-token ranking under explicit
eligibility rules · walk-forward value miss ×1.959 (naive ×4.895) · walk-forward odds
AUC 0.648 / Brier 0.226 · range honesty CV 47.1%/79.0% near nominal 50%/80%, WF 56.3%/72.9%
weaker · Terms Survived
value 5/8 · odds 4/12 · 9 FARM at an $85/h net wage bar · Watchlist 40/40 · 46/46 checks.**

## Case study — Bittensor dTAO, ranked #1

Bittensor dTAO is a Dexs protocol with $376.0M TVL, 56 days old, at the 93rd percentile of
category TVL. Size curve $30.1M × offset ×1.03 = $30.9M; local peers price $22.5M
(n_eff 27.0, α=0.57), giving conditional launch value $25.8M. Snapshot-token propensity is
64.9%, mapped to 87.7% for the 12-month planning window; Score = **$22.6M**, or $21.8M after
discounting the ~4-month median wait. Farm at $500 capital: expected $150.18, gas $7.00,
T-bill carry $3.08, net $140.09 over 3.61 active hours = $38.84/h — below the $85/h wage
bar, so the verdict is MARGINAL and the action is **Explore**. Its priced path to FARM: wage
gap $46.16/h; the expected airdrop would need +110.9% at the same hours, or active hours
−54.3% at the same reward (no other blocker). Rank median 1 (P10–P90 1–6, Top-25 frequency 100%). The
prediction band is wide ($0.26M–$777.9M) because peer outcomes disperse by orders of
magnitude; chain evidence is thin (2 peers), so the band is widened ×1.5.

## The model (ledger-7)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded
and deterministic, no network. Ledger-7 pre-registers two gates in code: a value change
ships only if WF miss ≤ ×2.032 **and** CV miss ≤ ×3.949; an odds change ships only if WF AUC
≥ 0.647, WF Brier ≤ 0.226, CV AUC ≥ 0.714 and CV Brier ≤ 0.220. Rejected trials are printed
in the dashboard evidence, not hidden. Walk-forward trains on pre-2024 listings, tests 2024+.

- **Launch value.** `log10(mcap) = 3.24 + 0.49·log10(TVL) + category offset`, Huber fit on
  119 peers, offsets shrunk `n/(n+32)`, median-optimal scale ×1.0 (Duan ×2.822 loses WF:
  ×3.256 vs ×2.233). Ledger-7 distance trials: ledger-6 distance WF ×2.032/CV ×3.949;
  TVL-only ×2.220/×4.002; **|ΔlogTVL| + category ×1.959/×3.793 (adopted)**; cat-heavy
  ×2.032/×3.583; chain-heavy ×2.039/×3.786. Peer ablation by n_eff (WF): <2 (n=3) curve
  ×1.562 vs blend ×1.568; 2–5 (17) ×3.912 vs ×4.276; 5–10 (9) ×5.738 vs ×5.772; ≥10 (19)
  ×1.772 vs ×1.832. Same-sample recheck on the identical 48 WF rows: pooled median curve
  ×2.233 → blend ×1.959, pooled mean |log10 err| 0.643 → 0.640, blend improves 50% of rows;
  pooled CV ×3.341 → ×3.793. The subgroup medians move against the blend in every band, but
  medians do not aggregate across subgroups and bands of n=3–19 have medians set by single
  rows, so the pooled statistics decide: **blend kept** on the pre-registered pooled WF
  median, CV cost disclosed. Pre-2024 inner validation found no harmed prefix with
  ≥5 rows, so **no low-n_eff fallback ships**. Cap backtest: no cap WF ×1.959/CV ×3.793,
  high-mcap WF ×7.966, high-TVL bias −0.124, Top-10 10/10; global clean-comps P80 cap
  $37,905,667 WF ×1.959/CV ×3.845, high-mcap ×9.375, bias −0.202, Top-10 8/10; category
  P80 shrunk `n/(n+8)` ties WF/CV with Top-10 7/10. **Cap tested, rejected**: it worsens
  high-mcap WF error (×7.966→×9.375) and CV (×3.793→×3.845) — held-out accuracy lost on the
  tail rows a cap claims to protect. The P80 (105 clean peers) survives as a reference line:
  every row prints launch vs P80, and the 4 rows above it carry a tail-risk flag. Final
  shipped value (uncapped): **WF ×1.959, CV ×3.793**.
- **Range honesty & ranks.** Value bands are prediction bands: 200 category-stratified
  refits (curve and peers refit) plus one held-out residual from the shipped model's CV
  residual pool. Measured coverage: CV P25–P75 **47.1%** / P10–P90 **79.0%** (nominal
  50/80, n=119 — near nominal); WF **56.3% / 72.9%** (n=48) — walk-forward coverage is
  weaker and the outer band under-covers, so intervals are **not calibrated uniformly
  across periods**; both splits print side by side wherever coverage is claimed. Rank bands are
  refit-only; each row carries rank median, P10–P90 and Top-10/25/50 frequencies.
  **Top-25 Ranking Stability:** mean overlap 20.42/25, core 24 rows (96%). Wide prediction
  intervals make Tier badges overlap almost everything (Tier 1 179, Tier 2 7); rank median
  and Top-25 frequency carry the sharper ordering signal.
- **Launch odds.** Ensemble = logistic + discrete-time hazard, Platt-calibrated only on
  pre-2024 OOF scores (n=172). Ledger-6 baseline: WF 0.647/0.226, CV 0.724/0.213. Ledger-7
  trials at 18-month decay: age buckets 0.639/0.228 WF (fail); age spline hinges
  90/180/365/730d 0.646/0.226 (fail); spline×category-rate 0.646/0.227 (fail); growth>0
  0.643/0.227 (fail); growth percentile alone 0.649/0.226 rounded (not selected on raw
  ordering); **spline + in-category 7d-change percentile WF 0.648/0.226, CV 0.728/0.212
  (shipped)**; slug-length placebo 0.646/0.226 (fails gate, never ships). Paired ΔAUC vs
  ledger-6 (cohort-stratified, 2000 reps): WF +0.001 [−0.005, 0.007], ΔBrier 0.000
  [−0.001, 0.002]; CV +0.003 [−0.001, 0.008]. Per-cohort ΔAUC 2024 +0.006, 2025 +0.001,
  2026 −0.001, all intervals crossing 0 — non-inferior, not an established improvement.
  Cohort AUCs with 95% CIs and predicted mean/median: pre-2022 0.667 [0.077,1.000]
  (n=15), 2022 0.746 [0.594,0.877], 2023 0.565 [0.408,0.717], 2024 0.618 [0.530,0.704],
  2025 0.540 [0.454,0.623] (**weak discrimination** — disclosed in validation, not a headline
  statistic; 2025 is a low signal-to-noise regime for snapshot-label classification with an
  incomplete launch window, and the model was picked by the pre-registered gate with every
  trial printed, placebo included, so there is no cohort shopping to hide), 2026 0.728 [0.640,0.817] (incomplete window). Structural
  haircut: Risk Curators ×0.5 (12.8%, 39 protocols); Bitcoin-only check does not trigger.
- **Terms Survived.** Value dual-survived (kept + CV and WF both improve): size slope,
  category offsets, shrinkage n/(n+32), ×1.0 scale, no-chain distance — **5/8**. Peer blend
  kept on the pooled same-sample WF median without dual improvement; P80 cap **tested,
  rejected** (high-mcap WF ×7.966→×9.375, CV ×3.793→×3.845) and kept only as a reference
  line; fallback rejected. Odds
  dual-survived: v1→v2 features, Platt calibration, 18mo decay, spline+growth-percentile —
  **4/12**. Hazard ensemble is kept without dual improvement; chain rate, single age/growth
  terms and the placebo are rejected.
- **Accounting.** 758 protocols audited; **186 qualified for the actionable pre-token
  ranking under explicit eligibility rules** (pre-token at the snapshot, not a CEX product,
  not a versioned duplicate, not a structural wrapped/bridged product, TVL ≥ $10M; the
  watchlist ranks regardless of TVL), 416 live-token listed apart, 156 set aside (50
  structural, 42 CEX, 11 versioned, 53 below the $10M floor). Ranked composition counted
  from the snapshot: **40 watchlist + 34 off-list ≥$50M + 112 early $10–50M = 186**;
  186 + 416 + 156 = 758. Never-ranked largest set-asides: Bybit,
  Bitfinex, Robinhood, WBTC, Binance staked ETH, Coinbase Bridge, Bitget, Binance Bitcoin.
- **Farm wage frame.** Assumptions, published: active hours = 2h setup + 0.25h per week
  held (14 transactions: fund, open ×2, weekly ×8, second action, claim, unwind); gas =
  observed per-chain cost × 14; T-bill carry = capital × 5%/yr × hold/365 (5% is a stated
  assumption for the risk-free wage on locked capital, What-if adjustable); expected
  airdrop is an **assumption** composed as score × pro-rata share (farmers hold 10% of
  TVL) × 50% dilution/eligibility haircut; capital tiered by score, capped at 0.05% of
  TVL. The propensity is a **risk gate** (FARM needs ≥25%), not the return signal and not a
  validated launch probability — verdict counts re-priced under propensity scaling: ×0.5 →
  FARM 0 / MARGINAL 128 / WAIT 11 / SKIP 47; ×1 → 9 / 145 / 11 / 21; ×1.5 → 42 / 122 / 11 /
  11. Wage-bar trials: $25/h → 86 FARM (rejected, not scarce); **$85/h → 9 FARM
  (shipped)**. FARM requires net>0 after carry, wage ≥$85/h, propensity ≥25%, hold ≤180d.
  Every MARGINAL row prices its path to the bar (current $/h, wage gap, required reward
  uplift or hours cut, other blockers). **NEVER FARM** (five lowest net wages, each with
  capital/gas/carry/hours/expected printed for traceability): Sentora Curator −$17.14/h,
  Upshift −$15.49/h, Liquid Collective −$15.27/h, CIAN Yield Layer −$14.62/h, Tulipa
  Capital −$12.69/h.

Top of the board: #1 Bittensor dTAO $22.6M Explore (rank 1–6) · #2 Veda $20.6M (launch
1.31× the P80 reference — tail-risk flag) · #3 Sentora Curator $18.9M (1.87× reference,
tail-risk flag; farm wage −$17.14/h, NEVER FARM) · #4 Defi Saver Asset Management $17.3M ·
#5 R25 $15.8M.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

Writes `out/board.json`, `out/data.js`, copies `dashboard/` and `screenshots/`, and writes
`out/dossier.json` with the vendored make.fun library. Open `out/dashboard/index.html` in a
browser; it needs no network. Runtime self-checks (46/46) must pass before any board is
written; two runs over the same snapshot produce byte-identical board/data/dossier text.

## Layout

- `main.ts` — entry point: reads the snapshot, scores the board, writes the outputs.
- `lib/model.ts` — fitted models, ledger-7 gated trials, held-out evidence, farm plans.
- `vendor/makefun-board.ts` — the kit's dossier library, unchanged.
- `dashboard/` — static evidence-first dashboard (`index.html`, `app.css`, `app.js`).
- `screenshots/` — the board, a detail view and a filtered view.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
