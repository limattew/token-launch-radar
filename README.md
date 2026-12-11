# Launch Ledger — pre-token launch radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/limattew/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

**DATA INTEGRITY** · model ledger-8 · snapshot 2026-11-14 · validation 59/59 runtime
self-checks (lanes, watchlist, sort, farm steps, bounds, wage bar, value/odds gates, cap
rejection + P80 reference flags, peer same-sample coverage, MARGINAL wage-gap paths, farm
sensitivity, placebo rejection, range coverage, rank frequencies/stability, NEVER FARM
ordering + traceability, composition, cohort/delta intervals, ablation coverage, terms
tables, action labels, universe trials, formula recompute, farm frame, universe audit steps sum/exclusion split sums/WF split covers universe, universe asymmetry counts inside positives, family ablation intervals ordered/finite, strict as-of recompute finite, WF calibration finite/bounded, cohort family gain 2023-2026, farm allocation scenarios sum to board, symmetric gate finite on nonempty mask) ·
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

Each row becomes a costed farm plan on a standard deployment — $7,500 locked for 12 weeks,
gas, T-bill carry, exit rule, expected net after carry — with a farmer action:
**Participate / Explore / Monitor / Deprioritize**. EV prices the token, not your share of
it; a 10% airdrop allocation, pro-rata sharing among farmers holding 10% of TVL, and a 50%
dilution haircut sit between EV and cash. Assumptions are adjustable in the dashboard
What-if panel (allocation, FDV haircut, T-bill carry). Every board row re-derives from the
printed formula `implied = round(launch × propensity)` (186/186 within $2 or 0.05%).

**758 protocols audited · 186 qualified for the actionable pre-token ranking under explicit
eligibility rules · walk-forward value miss ×1.959 (naive ×4.895) · odds on the 465-row
scoring universe: CV AUC 0.831 / Brier 0.180, WF AUC 0.698 / Brier 0.231 · range honesty CV
47.1%/79.0% near nominal 50%/80%, WF 56.3%/72.9% weaker · Terms Survived value 5/8 · odds
5/17 · 22 FARM at a $50/h net wage bar ($7,500 / 12 weeks) · formula recompute 186/186 ·
Watchlist 40/40 · 59/59 checks.**

## Case study — Bittensor dTAO, ranked #1

Bittensor dTAO is a Dexs protocol with $376.0M TVL, 56 days old, at the 93rd percentile of
category TVL. Size curve $30.1M × offset ×1.03 = $30.9M; local peers price $22.5M
(n_eff 27.0, α=0.57), giving conditional launch value $25.8M. The 12-month propensity is
91.0%; Score = **$23.5M**, or $22.7M after discounting the ~3.5-month median wait. Farm on
the standard $7,500 / 12-week deployment: net $138.64 over 5.0 active hours = $27.7/h —
below the $50/h wage bar, so the verdict is MARGINAL and the action is **Explore**, with
its priced path to FARM in the detail view. Rank median 1 (P10–P90 1–6, Top-25 frequency
100%). The value band prints P25–P75 first ($4.8M–$94.9M); the outer P10–P90 tail
($0.26M–$732.6M) is shown second because peer outcomes disperse by orders of magnitude;
chain evidence is thin (2 peers), so the band is widened ×1.5.

## The model (ledger-8)

Everything is fitted at runtime from the snapshot alone — Node standard library only, seeded
and deterministic, no network. Ledger-8 pre-registers its gates in code: a value change
ships only if WF miss ≤ ×2.032 **and** CV miss ≤ ×3.949; a family odds trial ships only if,
scored on the 465-row universe, WF AUC ≥ comparator −0.005 and WF Brier ≤ comparator +0.005
with CV AUC ≥ comparator +0.015 and CV Brier ≤ comparator −0.005, the comparator being the
ledger-7 configuration re-scored under the same mask. Rejected trials are printed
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
- **Launch odds.** Ensemble = logistic + discrete-time hazard (the hazard reads the family
  terms too), Platt-calibrated only on pre-2024 OOF scores. Ledger-8 scores odds on a
  **465-row universe** — dated protocols that record a token or could stand on the ranked
  board (286 with token, base rate 61.5%) — while training on all 645 dated rows, so
  printed scores measure discrimination on board-eligible rows. **Inclusion audit:**
  758 snapshot protocols (416 token / 342 pre-token); 645 dated (327/318) train every
  odds model; 113 undated (89/24) excluded before training; 465 scored (286/179);
  180 dated rows excluded from scoring (41/139): CEX 50 (13/37), structural 67 (28/39),
  versioned pre-token 11 (0/11), pre-token below the $10M floor 52 (0/52) — the last two
  are the 63 non-board-eligible pre-token rows. The rule is asymmetric by design: token
  rows are realized outcomes kept as positive evidence (92 of the 286 would fail the
  pre-token gate: 54 below $10M, 52 versioned), pre-token rows must be board-eligible.
  **Estimand:** relative tokenization-propensity ranking within this pre-defined
  candidate-eligible population, not launch probabilities outside it. Eligibility uses
  only snapshot fields fixed before scoring (listed_at, category, name pattern, snapshot
  TVL); every compared model scores the identical 465 rows against the identical
  snapshot-token label, so paired deltas are like-for-like (snapshot TVL is a
  snapshot-date screen, priced by the symmetric-gate sensitivity below). WF split inside
  the universe: train 135 (119/16, positive-heavy), test 330 (167/163). **Family** = brand stem
  (protocol name minus version suffix, first word); family features are sibling token
  presence, sibling token rate (shrunk), largest sibling mcap (log), and sibling count,
  computed train-only / expanding-window like the category rate so no row reads its own
  label. Universe-scored trials at 18-month decay: ledger-7 configuration (v13) comparator
  CV 0.760/0.207, WF 0.635/0.254; v13 + family CV 0.834/0.177, WF 0.698/0.234 (pass);
  v13 + family at 36-month decay 0.833/0.180, 0.694/0.230 (pass); **v2 + family CV
  0.831/0.180, WF 0.698/0.231 (shipped — best WF Brier at equal WF AUC, simpler set)**;
  v13 + family presence/rate 0.835/0.177, 0.688/0.237 (pass); family-stem shuffle
  placebo 0.799/0.195, 0.599/0.253 (**fails** — random-group rates lift CV but WF AUC
  falls, and the gate requires both). Family terms carry the
  largest standardized pushes after age (sibling rate +1.05, presence +0.59). **Paired WF
  ablation** (identical WF rows/split, cohort-stratified paired bootstrap, 2000 reps):
  v16 vs v2 ΔAUC **+0.063 [0.033, 0.093]**, ΔBrier −0.019 [−0.028, −0.010] (AUC
  0.698/0.634); v15 vs v13 +0.063 [0.034, 0.092], ΔBrier −0.020. **Strict as-of
  recompute:** a sibling token counts only with dated evidence it existed before the
  prediction date; the snapshot has no launch dates, so unknown-launch siblings are not
  assumed launched — presence/max-mcap read 0, the rate reads the neutral base rate,
  only the dated sibling count survives. Strict WF falls to **0.602/0.249** (paired
  ΔAUC −0.032 [−0.044, −0.020], gain retained −51%; v15 strict 0.604, −48%), and
  sibling-count-only v19 reads WF 0.602/0.254 (CV 0.775/0.203): **the WF family gain
  does not survive strict as-of**. The family signal is a snapshot-date signal — valid
  at the board's prediction point, where sibling token status is observed fact, and the
  CV gain (0.831 vs 0.760) is measured in that cross-sectional regime; WF 0.698 is
  snapshot-evidence walk-forward, bounded below by strict 0.602. **WF calibration**
  (n=330): climatology Brier 0.250 at base rate 0.506; shipped Brier 0.231, **Brier
  skill +0.074**, recalibration intercept −0.602 / slope 1.342 (descriptive, never fed
  back); comparator Brier 0.254, skill −0.014. Against the pre-2024 train climatology
  (Brier 0.391) skill would read +0.41 — not the headline, since it prices the
  train/test regime shift (train 88% token-positive vs 51% test) as skill.
  **Symmetric-gate sensitivity** (gate on both classes, n=373): shipped WF
  0.653/0.249 vs no-family 0.596/0.266; CV 0.823/0.176 vs 0.754/0.205 — the family
  gain survives the symmetric mask, so the asymmetric universe is not manufacturing
  the lift. Per-cohort family gain (shipped AUC / no-family AUC / ΔAUC): 2023 n=75
  0.513/0.507/+0.007 (**weak, disclosed**), 2024 n=98 0.577/0.538/+0.039, 2025 n=133
  0.615/0.520/+0.096, 2026† n=99 0.828/0.754/+0.074 (†incomplete window); pre-2022
  0.900 (n=11) and 2022 0.652 (n=49, Δ +0.109) print in the dashboard. The lift
  concentrates in 2025–2026, so pooled WF is regime-dependent. Ledger-7's
  full-snapshot headline (WF 0.648/0.226, CV 0.728/0.212) is a different universe, so
  the paired same-rows delta is the honest comparison. Structural haircut: Risk
  Curators ×0.5 (12.8%, 39 protocols); Bitcoin-only check does not trigger.
- **Terms Survived.** Value dual-survived (kept + CV and WF both improve): size slope,
  category offsets, shrinkage n/(n+32), ×1.0 scale, no-chain distance — **5/8**. Peer blend
  kept on the pooled same-sample WF median without dual improvement; P80 cap **tested,
  rejected** (high-mcap WF ×7.966→×9.375, CV ×3.793→×3.845) and kept only as a reference
  line; fallback rejected. Odds
  dual-survived: v1→v2 features, Platt calibration, 18mo decay, spline+growth-percentile,
  v2 + family terms — **5/17**. Hazard ensemble is kept without dual improvement; chain
  rate, single age/growth terms, the placebo, the universe restriction itself and the
  non-shipped family variants are rejected.
- **Accounting.** 758 protocols audited; **186 qualified for the actionable pre-token
  ranking under explicit eligibility rules** (pre-token at the snapshot, not a CEX product,
  not a versioned duplicate, not a structural wrapped/bridged product, TVL ≥ $10M; the
  watchlist ranks regardless of TVL), 416 live-token listed apart, 156 set aside (50
  structural, 42 CEX, 11 versioned, 53 below the $10M floor). Ranked composition counted
  from the snapshot: **40 watchlist + 34 off-list ≥$50M + 112 early $10–50M = 186**;
  186 + 416 + 156 = 758. Never-ranked largest set-asides: Bybit,
  Bitfinex, Robinhood, WBTC, Binance staked ETH, Coinbase Bridge, Bitget, Binance Bitcoin.
- **Farm wage frame ($7,500 / 12 weeks).** Every row is priced on the same standard
  deployment so wages compare like for like. Assumptions, published: capital $7,500 locked
  84 days; active hours = 2h setup + 0.25h per week = 5.0h (18 transactions: fund, open
  ×2, weekly ×12, second action, claim, unwind); gas = observed per-chain cost × 18;
  T-bill carry = $7,500 × 5%/yr × 84/365 (5% stated assumption, What-if adjustable);
  expected airdrop is an **assumption** composed as score × 10% airdrop allocation ×
  pro-rata share (farmers hold 10% of TVL, share capped at 0.1%) × 50%
  dilution/eligibility haircut. The 10% allocation is a **scenario assumption** — no
  launch in the snapshot reports its farmer allocation. Allocation scenarios through
  the same verdict path: 5% → FARM 0 / MARGINAL 68 / WAIT 11 / SKIP 107; 10% (base) →
  22 / 101 / 11 / 52; 15% → 54 / 104 / 11 / 17. The propensity is a **risk gate** (FARM needs ≥25%), not
  the return signal — verdict counts re-priced under propensity scaling: ×0.5 → FARM 0 /
  MARGINAL 68 / WAIT 11 / SKIP 107; ×1 → 22 / 101 / 11 / 52; ×1.5 → 47 / 110 / 11 / 18.
  Wage-bar trials: $25/h → 57 FARM (rejected, not scarce); **$50/h → 22 FARM (shipped,
  closest to the 13-row scarce band)**; $85/h → 3 (too strict). FARM requires net>0 after
  carry, wage ≥$50/h, propensity ≥25%, hold ≤180d. Every MARGINAL row prices its path to
  the bar. **NEVER FARM** (five lowest net wages, inputs printed for traceability):
  Sentora Curator −$32.95/h, CIAN Yield Layer −$24.00/h, Upshift −$23.16/h, Liquid
  Collective −$22.77/h, YieldFi −$21.67/h.

Top of the board: #1 Bittensor dTAO $23.5M Explore (rank 1–6) · #2 Veda $23.1M (launch
1.31× the P80 reference — tail-risk flag) · #3 Sentora Curator $21.7M (1.86× reference,
tail-risk flag; farm wage −$32.95/h, NEVER FARM) · #4 R25 $18.9M FARM · #5 Steakhouse
Financial $17.2M.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

Writes `out/board.json`, `out/data.js`, copies `dashboard/` and `screenshots/`, and writes
`out/dossier.json` with the vendored make.fun library. Open `out/dashboard/index.html` in a
browser; it needs no network. Runtime self-checks (59/59) must pass before any board is
written; two runs over the same snapshot produce byte-identical board/data/dossier text.

## Layout

- `main.ts` — entry point: reads the snapshot, scores the board, writes the outputs.
- `lib/model.ts` — fitted models, ledger-8 gated trials, held-out evidence, farm plans.
- `vendor/makefun-board.ts` — the kit's dossier library, unchanged.
- `dashboard/` — static evidence-first dashboard (`index.html`, `app.css`, `app.js`).
- `screenshots/` — the board, a detail view and a filtered view.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
