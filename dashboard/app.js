(function () {
'use strict';
var D = window.RADAR;
if (!D) return;
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
function usd(n) {
 if (n == null || !isFinite(n)) return 'n/a';
 var a = Math.abs(n);
 if (a >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
 if (a >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
 if (a >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
 return '$' + Math.round(n);
}
function usdFull(n) { return n == null ? 'n/a' : '$' + Math.round(n).toLocaleString('en-US'); }
function pct(n, d) { return n == null ? 'n/a' : (n * 100).toFixed(d == null ? 1 : d) + '%'; }
function chg(n) {
 if (n == null) return '<span class="band">n/a</span>';
 return '<span class="' + (n < 0 ? 'neg' : 'pos') + '">' + (n > 0 ? '+' : '') + n.toFixed(1) + '%</span>';
}
$('m-asof').textContent = D.as_of; $('m-total').textContent = D.lanes.total + ' protocols'; $('m-floor').textContent = usd(D.floor_usd) + ' TVL';
$('l-ranked').textContent = D.lanes.ranked; $('l-live').textContent = D.lanes.live; $('l-aside').textContent = D.lanes.set_aside;
$('l-aside-parts').textContent = D.lanes.aside_structural + ' structural · ' + D.lanes.aside_cex + ' CEX · ' + D.lanes.aside_versioned + ' versioned · ' + D.lanes.aside_below_floor + ' below $10M floor';
$('f-source').textContent = 'Snapshot: ' + D.source;
var E = D.evidence;
var x3 = function (n) { return '×' + Number(n).toFixed(3); };
var n3 = function (n) { return Number(n).toFixed(3); };
var sg = function (v) { return (v >= 0 ? '+' : '') + n3(v); };
$('c-total').textContent = D.lanes.total; $('c-wf-miss').textContent = x3(E.wf_miss); $('c-wf-base').textContent = x3(E.wf_baseline_miss);
$('c-wf-auc').textContent = n3(E.odds_wf_auc); $('c-wf-brier').textContent = n3(E.odds_wf_brier);
$('c-checks').textContent = E.self_checks.passed + '/' + E.self_checks.total; $('ev-formula').textContent = E.value_formula;
$('ev-checks').textContent = E.self_checks.passed + '/' + E.self_checks.total;
var setT = function (id, v) { var el = $(id); if (el) el.textContent = v; };
var pct0 = function (n) { return Math.round(n * 100) + '%'; };
setT('ev-tier1', E.tier1_n); setT('ev-tier2', E.tier2_n); setT('ev-thin', E.chain_thin_n);
setT('s-audit', D.lanes.total); setT('s-wf-miss', x3(E.wf_miss)); setT('c-cv-auc', n3(E.odds_cv_auc));
setT('s-audit-small', D.lanes.ranked + ' ranked · ' + D.lanes.live + ' live-token · ' + D.lanes.set_aside + ' set aside');
setT('s-range', pct0(E.range_honesty.cv.p25_p75) + ' CV · ' + pct0(E.range_honesty.wf.p25_p75) + ' WF');
setT('s-odds', n3(E.odds_cv_auc) + ' / ' + n3(E.odds_wf_auc));
setT('s-odds-small', E.odds_universe.n + '-row universe · Brier ' + n3(E.odds_cv_brier) + ' / ' + n3(E.odds_wf_brier));
setT('s-recompute', E.recompute.ok_n + '/' + E.recompute.n); setT('r-count', E.recompute.ok_n + '/' + E.recompute.n);
setT('s-farm', D.rows.filter(function (r) { return r.verdict === 'FARM'; }).length + ' FARM');
setT('s-farm-small', '$' + E.farm_wage_bar + '/h bar · $7,500 / 12 weeks'); setT('wi-bar', E.farm_wage_bar);
var vc = {};
D.rows.forEach(function (r) { vc[r.verdict] = (vc[r.verdict] || 0) + 1; });
setT('farm-counts', 'FARM ' + (vc.FARM || 0) + ' / MARGINAL ' + (vc.MARGINAL || 0) + ' / WAIT ' + (vc.WAIT || 0) + ' / SKIP ' + (vc.SKIP || 0) + '. Every MARGINAL detail prices its path to the $' + E.farm_wage_bar + '/h bar.');
setT('comp-watch', E.composition.watchlist); setT('comp-off', E.composition.off_list); setT('comp-early', E.composition.early);
setT('never-ranked', E.never_ranked.map(function (n) { return n.name + ' ' + usd(n.tvl_usd) + ' (' + n.reason + ')'; }).join(' · '));
setT('never-farm', E.never_farm.map(function (n) { return n.name + ' ' + usdFull(n.per_hour) + '/h'; }).join(' · ') + ' — five lowest net wages; inputs print in each detail.');
setT('rank-stability', 'Top-25 stability: overlap ' + E.rank_stability.mean_overlap.toFixed(2) + '/25; core ' + E.rank_stability.core_n + ' rows (' + pct0(E.rank_stability.core_share) + '). Tier 1 = ' + E.tier1_n + ', Tier 2 = ' + E.tier2_n + ' — weak discriminators; use rank median/Top-25 frequency. Thin-chain: ' + E.chain_thin_n + ' (band ×1.5).');
var T = function (id, h, a, f) { var el = $(id); if (el) el.innerHTML = '<tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' + a.map(function (v) { var c = f(v); return '<tr' + (c[1] ? ' class="kept"' : '') + '>' + c[0].map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join(''); };
var yn = function (b) { return b ? 'yes' : 'no'; };
T('distance-trials', ['Peer distance', 'WF', 'CV', 'Kept'], E.distance_trials, function (d) { return [[esc(d.label), x3(d.wf_miss), x3(d.cv_miss), yn(d.kept)], d.kept]; });
T('cap-trials', ['Cap trial', 'Cap', 'WF/CV', 'High-mcap WF', 'Bias WF', 'Top10'], E.cap_trials, function (c) { return [[esc(c.label), c.cap_usd ? usd(c.cap_usd) : '—', x3(c.wf_miss) + '/' + x3(c.cv_miss), x3(c.wf_high_mcap_err), c.wf_high_tvl_bias.toFixed(3), c.top10_overlap + '/10'], c.kept]; });
T('peer-ablation', ['WF ablation n_eff', 'n', 'Curve', 'Blend'], E.peer_ablation, function (g) { return [[esc(g.group), g.n, x3(g.curve_miss), x3(g.blend_miss)], false]; });
var SS = E.peer_same_sample;
setT('peer-fallback', 'Same-sample recheck (' + SS.n + ' WF rows): pooled median ' + x3(SS.curve_miss) + ' → ' + x3(SS.blend_miss) + ', mean |log10 err| ' + SS.curve_mean_abs_log.toFixed(3) + ' → ' + SS.blend_mean_abs_log.toFixed(3) + ', blend improves ' + pct0(SS.blend_improved_share) + ' of rows. Subgroup medians move the other way, so pooled statistics decide. CV ' + x3(SS.cv_curve_miss) + '→' + x3(SS.cv_blend_miss) + ' is the disclosed price. Blend ' + (SS.blend_kept ? 'kept' : 'removed') + '.');
T('range-honesty', ['Split', 'n', 'P25–P75 / 50%', 'P10–P90 / 80%'], [['5-fold CV', E.range_honesty.cv], ['Walk-forward', E.range_honesty.wf]], function (v) { return [[v[0], v[1].n, '<b>' + (v[1].p25_p75 * 100).toFixed(1) + '%</b>', '<b>' + (v[1].p10_p90 * 100).toFixed(1) + '%</b>'], false]; });
T('odds-trials8', ['Trial (universe-scored)', 'CV AUC/Brier', 'WF AUC/Brier', 'Gate'], E.odds_trials8, function (t) { return [[esc(t.label), n3(t.cv_auc) + '/' + n3(t.cv_brier), n3(t.wf_auc) + '/' + n3(t.wf_brier), t.kept ? 'shipped' : (t.label.indexOf('comparator') >= 0 ? '—' : 'pass')], t.kept]; });
var UA = E.universe_audit, FA = E.family_asof, WC = E.wf_calibration, SG = E.symmetric_gate;
T('universe-audit', ['Universe step', 'n', 'token / pre-token'], UA.rows.concat(UA.excluded_breakdown.map(function (r) { return { step: 'excluded: ' + r.step, n: r.n, pos: r.pos, neg: r.neg }; })), function (r) { return [[esc(r.step), r.n, r.pos + ' / ' + r.neg], r.step.indexOf('Scoring universe') === 0]; });
setT('audit-estimand', 'Estimand: ' + UA.estimand + ' Asymmetry: ' + UA.asymmetry.token_would_fail_pretoken_gate + ' of ' + UA.rows[3].pos + ' included token rows would fail the pre-token gate (' + UA.asymmetry.token_below_floor + ' below $10M, ' + UA.asymmetry.token_versioned + ' versioned) — realized outcomes kept as positive evidence; ' + UA.asymmetry.pretoken_excluded_gate + ' pre-token rows excluded by that gate. WF split: train ' + UA.wf_split.train_n + ' (' + UA.wf_split.train_pos + '/' + UA.wf_split.train_neg + '), test ' + UA.wf_split.test_n + ' (' + UA.wf_split.test_pos + '/' + UA.wf_split.test_neg + '). ' + UA.scoring_note);
T('family-ablation', ['Paired WF ablation (identical rows/split)', 'WF AUC with/without', 'ΔAUC [95% CI]', 'ΔBrier [95% CI]', 'Gain kept'], E.family_ablation, function (r) { return [[esc(r.pair) + ' — ' + esc(r.regime), n3(r.auc_with) + ' / ' + n3(r.auc_without), sg(r.d_auc) + ' [' + n3(r.lo) + ', ' + n3(r.hi) + ']', sg(r.d_brier) + ' [' + n3(r.b_lo) + ', ' + n3(r.b_hi) + ']', r.gain_retained == null ? '—' : Math.round(r.gain_retained * 100) + '%'], false]; });
setT('asof-note', FA.rule + ' Strict WF ' + n3(FA.strict_wf_auc) + '/' + n3(FA.strict_wf_brier) + ' vs shipped-regime ' + n3(FA.shipped_wf_auc) + '/' + n3(FA.shipped_wf_brier) + '; count-only v19 WF ' + n3(FA.count_only_wf_auc) + '/' + n3(FA.count_only_wf_brier) + ' (CV ' + n3(FA.count_only_cv_auc) + '/' + n3(FA.count_only_cv_brier) + '). The WF family gain does not survive strict as-of: the signal is snapshot-date sibling token status, valid at the board prediction point, not a temporal predictor.');
setT('wf-calibration', 'WF calibration (n=' + WC.n + '): climatology Brier ' + n3(WC.baseline_brier) + ' at base rate ' + n3(WC.base_rate) + '; shipped Brier ' + n3(WC.shipped.brier) + ', Brier skill ' + sg(WC.shipped.bss) + ', recalibration intercept ' + n3(WC.shipped.intercept) + ' / slope ' + n3(WC.shipped.slope) + ' (0/1 perfect; descriptive, never fed back). Comparator: Brier ' + n3(WC.comparator.brier) + ', skill ' + sg(WC.comparator.bss) + ', intercept ' + n3(WC.comparator.intercept) + ' / slope ' + n3(WC.comparator.slope) + '. Shipped over-predicts (mean ' + n3(WC.shipped.mean_pred) + ' vs observed ' + n3(WC.shipped.observed) + '): pre-2024 train is 88% token-positive vs 51% in test.');
setT('sym-gate', 'Symmetric-gate sensitivity (gate on both classes; n=' + SG.n + ', ' + SG.pos + '/' + SG.neg + '): shipped WF ' + n3(SG.shipped_wf_auc) + '/' + n3(SG.shipped_wf_brier) + ' vs no-family base ' + n3(SG.base_wf_auc) + '/' + n3(SG.base_wf_brier) + '; CV ' + n3(SG.shipped_cv_auc) + '/' + n3(SG.shipped_cv_brier) + ' vs ' + n3(SG.base_cv_auc) + '/' + n3(SG.base_cv_brier) + '. ' + SG.note);
setT('c-audit', UA.rows[1].n + ' dated → ' + UA.rows[3].n + ' scored (' + UA.rows[4].n + ' excluded: ' + UA.excluded_breakdown[0].n + ' CEX · ' + UA.excluded_breakdown[1].n + ' structural · ' + (UA.excluded_breakdown[2].n + UA.excluded_breakdown[3].n) + ' non-board-eligible) · strict as-of WF ' + n3(FA.strict_wf_auc));
T('farm-alloc', ['Allocation scenario', 'FARM', 'MARGINAL', 'WAIT', 'SKIP'], E.farm_allocation, function (s) { return [[Math.round(s.allocation * 100) + '% — ' + esc(s.note), s.farm_n, s.marginal_n, s.wait_n, s.skip_n], s.allocation === 0.1]; });
T('odds-trials7', ['Trial', 'CV AUC/Brier', 'WF AUC/Brier', 'Gate'], E.odds_trials7, function (t) { return [[esc(t.label), n3(t.cv_auc) + '/' + n3(t.cv_brier), n3(t.wf_auc) + '/' + n3(t.wf_brier), t.kept ? 'pass' : 'fail'], t.kept]; });
T('cohort-table', ['Cohort', 'n pos/neg', 'AUC shipped/base', 'Family ΔAUC [95% CI]', 'Brier shipped/base'], E.cohort_family, function (c) { return [[esc(c.cohort) + (c.incomplete ? '†' : ''), c.n + ' (' + c.pos + '/' + c.neg + ')', (c.auc == null ? 'n/a' : n3(c.auc)) + ' / ' + (c.base_auc == null ? 'n/a' : n3(c.base_auc)) + (c.auc != null && c.auc < 0.55 ? ' — weak' : ''), c.d_auc == null ? 'n/a' : sg(c.d_auc) + (c.d_lo == null ? '' : ' [' + n3(c.d_lo) + ', ' + n3(c.d_hi) + ']'), n3(c.brier) + ' / ' + n3(c.base_brier)], false]; });
T('value-terms', ['Value term', 'CV', 'WF', 'Kept/dual'], E.value_terms, function (t) { return [[esc(t.term), x3(t.loo_before) + '→' + x3(t.loo_after), x3(t.wf_before) + '→' + x3(t.wf_after), yn(t.kept) + '/' + yn(t.dual)], t.dual]; });
T('odds-terms', ['Odds term', 'CV AUC', 'WF AUC', 'Kept/dual'], E.odds_terms, function (t) { return [[esc(t.term), n3(t.cv_before) + '→' + n3(t.cv_after), n3(t.wf_before) + '→' + n3(t.wf_after), yn(t.kept) + '/' + yn(t.dual)], t.dual]; });
T('farm-bars', ['Wage bar', 'FARM rows', 'Decision'], E.farm_bar_trials, function (t) { return [['$' + t.bar + '/h', t.kept ? '<b>' + t.farm_n + '</b>' : t.farm_n, t.kept ? 'kept' : 'rejected'], t.kept]; });
$('c-peers').textContent = E.peer_n;
if (D.integrity) {
 var setHash = function (id, h) { var el = $(id); if (el) { el.textContent = String(h).slice(0, 16) + '…'; el.title = h; } };
 setHash('i-data', D.integrity.dataset_sha256); setHash('i-build', D.integrity.build_sha256);
 $('i-model').textContent = D.integrity.model_version; $('i-asof').textContent = D.integrity.as_of; $('i-checks').textContent = D.integrity.checks;
}
var vv = $('value-variants');
if (vv && E.value_variants) vv.innerHTML = '<tr><th>Variant</th><th>WF</th><th>CV</th></tr>' + E.value_variants.map(function (v) { return '<tr' + (v.kept ? ' class="kept"' : '') + '><td>' + esc(v.label) + '</td><td>' + x3(v.wf_miss) + '</td><td>' + x3(v.cv_miss) + '</td></tr>'; }).join('');
var r0 = D.rows[0];
if (r0) {
 $('cs-name').textContent = r0.name; $('cs-cat').textContent = r0.category || 'uncategorized'; $('cs-tvl').textContent = usd(r0.tvl_usd);
 $('cs-age').textContent = r0.age_days == null ? 'undated' : r0.age_days + ' days';
 $('cs-pct').textContent = Math.round((r0.tvl_pct_category || 0) * 100) + 'th';
 $('cs-size').textContent = usd(r0.size_value_usd); $('cs-offset').textContent = '×' + r0.offset_mult.toFixed(2);
 $('cs-curve').textContent = usd(r0.size_value_usd * r0.offset_mult);
 $('cs-neff').textContent = r0.peer_n_eff == null ? 'n/a' : r0.peer_n_eff.toFixed(1);
 $('cs-peer').textContent = r0.peer_value_usd == null ? 'n/a' : usd(r0.peer_value_usd);
 $('cs-alpha').textContent = r0.peer_alpha == null ? '0' : r0.peer_alpha.toFixed(2);
 $('cs-launch').textContent = usd(r0.launch_value_usd); $('cs-odds').textContent = pct(r0.odds12, 0);
 $('cs-ev').textContent = usd(r0.implied_value_usd); $('cs-disc').textContent = usd(r0.discounted_ev_usd); $('cs-net').textContent = usd(r0.farm.net);
 setT('cs-band-tight', usd(r0.value_p25) + '–' + usd(r0.value_p75)); setT('cs-band-wide', usd(r0.value_p10) + '–' + usd(r0.value_p90));
}
var state = { q: '', cat: '', chain: '', verdict: '', minEv: 0, sort: 'ev', selected: null };
var scenario = { alloc: 10, fdv: 1, carry: 5 };
function scenarioActive() { return scenario.alloc !== 10 || scenario.fdv !== 1 || scenario.carry !== 5; }
function derive(r) {
 var ev = Math.round(r.implied_value_usd * scenario.fdv), expected = ev * 0.1 * r.farm.user_share * 0.5 * (scenario.alloc / 10), carry = r.farm.capital * (scenario.carry / 100) * (r.farm.hold_days / 365), costs = r.farm.gas_total + carry, net = expected - costs, hours = r.farm.active_hours || (2 + (r.farm.hold_days / 7) * 0.25), perHour = net / hours, falling = (r.change_7d != null && r.change_7d <= -15);
 var verdict = falling && net > 0 ? 'WAIT' : net > 0 && perHour >= D.farm_wage_bar && r.odds12 >= 0.25 && r.farm.hold_days <= 180 ? 'FARM' : net > 0 ? 'MARGINAL' : falling ? 'WAIT' : 'SKIP';
 return { base: r, slug: r.slug, ev: ev, launch: Math.round(r.launch_value_usd * scenario.fdv), conservative: Math.round(r.conservative_ev_usd * scenario.fdv), discounted: Math.round(ev * r.discount_factor), expected: expected, carry: carry, costs: costs, net: net, per_hour: perHour, verdict: verdict, srank: 0 };
}
var derived = [];
var bySlug = {};
function recompute() {
 derived = D.rows.map(derive);
 derived.slice().sort(function (a, b) { return b.ev - a.ev || a.base.rank - b.base.rank; }).forEach(function (d, i) { d.srank = i + 1; });
 bySlug = {};
 derived.forEach(function (d) { bySlug[d.slug] = d; });
 maxEv = derived.reduce(function (m, d) { return Math.max(m, d.ev); }, 0);
 $('wi-banner').hidden = !scenarioActive();
 state.minEv = sliderEv();
 $('f-ev-label').textContent = state.minEv > 0 ? '≥ ' + usd(state.minEv) : 'any';
}
var cats = {}, chains = {};
D.rows.forEach(function (r) {
 if (r.category) cats[r.category] = 1;
 r.chains.forEach(function (c) { chains[c] = 1; });
});
Object.keys(cats).sort().forEach(function (c) { $('f-cat').insertAdjacentHTML('beforeend', '<option>' + esc(c) + '</option>'); });
Object.keys(chains).sort().forEach(function (c) { $('f-chain').insertAdjacentHTML('beforeend', '<option>' + esc(c) + '</option>'); });
var maxEv = D.rows.reduce(function (m, r) { return Math.max(m, r.implied_value_usd); }, 0);
var evSlider = $('f-ev');
function sliderEv() { return Math.round(maxEv * Math.pow(evSlider.value / 100, 2)); }
function filtered() {
 var rows = derived.filter(function (d) {
  var r = d.base;
  if (state.q && (r.name + ' ' + r.slug).toLowerCase().indexOf(state.q) < 0) return false;
  if (state.cat && r.category !== state.cat) return false;
  if (state.chain && r.chains.indexOf(state.chain) < 0) return false;
  if (state.verdict && d.verdict !== state.verdict) return false;
  if (d.ev < state.minEv) return false;
  return true;
 });
 var keyFn = { ev: function (d) { return d.ev; }, conservative: function (d) { return d.conservative; }, discounted: function (d) { return d.discounted; }, tvl: function (d) { return d.base.tvl_usd; }, odds: function (d) { return d.base.odds12; }, launch: function (d) { return d.launch; } }[state.sort];
 rows.sort(function (a, b) { return keyFn(b) - keyFn(a) || a.srank - b.srank; });
 return rows;
}
function renderBoard() {
 var rows = filtered();
 $('f-count').textContent = rows.length + ' of ' + D.rows.length + ' ranked protocols';
 $('board-empty').hidden = rows.length > 0;
 $('board-body').innerHTML = rows.map(function (d) {
  var r = d.base;
  return '<tr data-slug="' + esc(r.slug) + '"' + (state.selected === r.slug ? ' class="selected"' : '') + '>' +
   '<td class="num">' + d.srank + '</td>' +
   '<td><span class="pname">' + esc(r.name) + '</span>' + (r.watchlist ? '<span class="watch">watchlist</span>' : '') + tierBadge(r) +
   '<span class="psub">' + esc(r.chains.slice(0, 3).join(', ')) + (r.age_days != null ? ' · ' + r.age_days + 'd old' : '') + '</span></td>' +
   '<td>' + esc(r.category || '—') + '</td><td class="num">' + usd(r.tvl_usd) + '</td><td class="num">' + usd(d.launch) + '</td>' +
   '<td class="num">' + (r.launch_vs_p80_ref == null ? 'n/a' : r.launch_vs_p80_ref.toFixed(2) + '×' + (r.above_p80_ref ? '<span class="psub">tail risk</span>' : '')) + '</td>' +
   '<td class="num">' + pct(r.odds12, 0) + '</td><td class="num"><b>' + usd(d.ev) + '</b></td>' +
   '<td class="num">' + usd(d.conservative) + '</td><td class="num">' + usd(d.discounted) + '</td>' +
   '<td><span class="chip ' + d.verdict + '">' + d.verdict + '</span></td>' +
   '<td><span class="chip act-' + r.action + '">' + r.action + '</span></td>' +
   '<td class="num band">' + r.rank_median + ' (' + r.rank_p10 + '–' + r.rank_p90 + ')<span class="psub">T25 ' + pct(r.rank_top25_freq, 0) + '</span></td>' +
   '<td class="num">' + chg(r.change_7d) + '</td></tr>';
 }).join('');
}
function kv(k, v) { return '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>'; }
function tierBadge(r) {
 if (r.tier === 1) return '<span class="tier tier1" title="p25–p75 EV interval overlaps the leader’s">Tier 1</span>';
 if (r.tier === 2) return '<span class="tier tier2" title="p10–p90 EV interval overlaps the leader’s; p25–p75 does not">Tier 2</span>';
 return '';
}
function tierDetail(r) {
 var leader = D.rows[0];
 var tight = usd(r.value_p25 * r.odds12) + ' – ' + usd(r.value_p75 * r.odds12);
 var leaderTight = usd(leader.value_p25 * leader.odds12) + ' – ' + usd(leader.value_p75 * leader.odds12);
 var wide = usd(r.value_p10 * r.odds12) + ' – ' + usd(r.value_p90 * r.odds12);
 if (r.tier === 1 && r.rank === 1) return '<p class="small"><b>Tier 1</b> leader. Tier 1 overlaps its p25–p75 EV interval (' + leaderTight + '); Tier 2 only p10–p90.</p>';
 if (r.tier === 1) return '<p class="small"><b>Tier 1</b>: p25–p75 EV interval (' + tight + ') overlaps #1 (' + leaderTight + ').</p>';
 if (r.tier === 2) return '<p class="small"><b>Tier 2</b>: p10–p90 EV interval (' + wide + ') overlaps #1; p25–p75 (' + tight + ') does not.</p>';
 return '';
}
function renderDetail(d) {
 var r = d.base;
 var el = $('detail');
 var maxPush = Math.max.apply(null, r.drivers.map(function (d) { return Math.abs(d.push); }).concat([0.01]));
 var drivers = r.drivers.map(function (d) {
  var w = Math.round(Math.abs(d.push) / maxPush * 100);
  var neg = d.push < 0;
  return '<div class="driver"><span class="dl">' + esc(d.label) + '</span><span class="bar"><span class="fill' + (neg ? ' negf' : '') + '" style="left:' + (neg ? 100 - w : 0) + '%;width:' + w + '%"></span></span><span class="dv">' + (d.push > 0 ? '+' : '') + d.push.toFixed(2) + '</span></div>';
 }).join('');
 var peers = r.peers.map(function (p) {
  return '<tr><td>' + esc(p.name) + '</td><td>' + usd(p.tvl_usd) + '</td><td>' + usd(p.mcap_usd) + '</td><td>' + p.ratio.toFixed(2) + '×</td></tr>';
 }).join('');
 var steps = r.farm.steps.map(function (s) {
  var m = s.match(/^(.*) Cost: (.*)\. Time: (.*)\.$/);
  return m ? '<li>' + esc(m[1]) + '<br><span class="sc">Cost: ' + esc(m[2]) + ' · Time: ' + esc(m[3]) + '</span></li>' : '<li>' + esc(s) + '</li>';
 }).join('');
 var verdictWhy = {
  FARM: 'net wage clears the $' + D.farm_wage_bar + '/h bar after gas, carry and the 50% haircut; propensity over the 25% gate.',
  MARGINAL: 'expected airdrop beats costs but a FARM condition fails — the farm card prices the gap and names every blocker.',
  WAIT: 'TVL fell ≥15% in 7 days; wait for the slide to stop.',
  SKIP: 'expected airdrop does not cover gas plus carry.'
 }[d.verdict];
 var catPct = Math.round((r.tvl_pct_category || 0) * 100);
 var baseRate = Math.round(((D.evidence && D.evidence.odds_base_rate) || 0.549) * 100);
 var signals = ['TVL at ' + catPct + 'th pct of ' + (r.category || 'its category')];
 signals.push(r.chain_peer_rate != null ? 'Chain peers record tokens ' + pct(r.chain_peer_rate, 0) + ' (n=' + r.chain_peer_n + ') vs ' + baseRate + '% base' : 'No primary-chain peers — evidence absent');
 if (r.age_days == null) signals.push('No listed date — age uses the median');
 else if (r.age_days >= 180 && r.age_days <= 730) signals.push('Age ' + r.age_days + 'd in the 180–730d peak window');
 else if (r.age_days < 180) signals.push('Only ' + r.age_days + 'd old — odds lean on TVL velocity');
 else if (r.age_days > 1095) signals.push('Over 3y tokenless — late launches discounted');
 else signals.push('Age ' + r.age_days + 'd, past the peak window');
 if (r.category_rate != null) signals.push('Category peers record tokens ' + pct(r.category_rate, 0));
 if (r.drivers.length) signals.push('Strongest driver: ' + r.drivers[0].label + ' (' + sg(r.drivers[0].push) + ' logit)');
 var bandX = r.value_p10 > 0 ? (r.value_p90 / r.value_p10) : 0;
 var keyUncertainty = r.chain_thin ? 'Key uncertainty: thin chain evidence (n=' + r.chain_peer_n + '); band ×1.5.' : 'Key uncertainty: value band spans ×' + bandX.toFixed(1) + ' (p10–p90); EV is a range.';
 var curveLaunch = r.size_value_usd * r.offset_mult;
 el.innerHTML =
  '<button class="close-x" id="d-close" type="button">Close</button>' +
  '<h2>#' + d.srank + ' ' + esc(r.name) + (r.watchlist ? '<span class="watch">watchlist</span>' : '') + '</h2>' +
  '<p class="small">' + esc(r.category || 'Uncategorized') + ' · ' + esc(r.chains.join(', ')) + ' · listed ' + esc(r.listed_at || 'unknown') + (r.age_days != null ? ' (' + r.age_days + ' days before the snapshot)' : '') + ' · 7d TVL ' + (r.change_7d == null ? 'n/a' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + '</p>' +
  '<p class="verdict-line"><span class="chip ' + d.verdict + '">' + d.verdict + '</span> <span class="chip act-' + r.action + '">' + r.action + '</span> Score (propensity × median value) <b>' + usdFull(d.ev) + '</b> — ' + verdictWhy + '</p>' +
  '<div class="d-grid">' +
 '<div class="d-card"><h3>Probability</h3>' +
  kv('Propensity (model score)', pct(r.odds_life)) + kv('Category peer token rate', r.category_rate == null ? 'n/a' : pct(r.category_rate)) +
  kv('Chain peers (LOO)', r.chain_peer_rate == null ? 'n/a (n=' + r.chain_peer_n + ')' : pct(r.chain_peer_rate) + ' (n=' + r.chain_peer_n + ')') +
  kv('Structural haircut', r.structural_multiplier < 1 ? '×' + r.structural_multiplier : 'none') + kv('Odds 12m (after haircut)', pct(r.odds12)) +
  '<p class="small">Propensity score for 12-month planning — relative prioritization signal, not a validated launch probability.</p>' +
  (r.structural_reason !== 'none' ? '<p class="small">' + esc(r.structural_reason) + '.</p>' : '') +
  '<p class="small">Strongest drivers (logit push, + raises odds):</p>' + drivers + '</div>' +
  '<div class="d-card"><h3>Valuation</h3>' +
  kv('TVL', usdFull(r.tvl_usd)) + kv('Size-curve value', usd(r.size_value_usd)) +
  kv('Category offset ×', r.offset_mult.toFixed(2)) + kv('Retransformation scale', '×' + r.smearing.toFixed(2)) +
  kv('Curve launch value', usd(curveLaunch)) +
  (r.peer_value_usd != null ? kv('Peer estimate (α=' + r.peer_alpha.toFixed(2) + ', n_eff=' + r.peer_n_eff.toFixed(1) + ')', usd(r.peer_value_usd)) : '') +
  kv('Median launch value', usdFull(d.launch)) +
  kv('P80 reference (not a cap)', usd(r.p80_ref_usd) + ' · launch ' + r.launch_vs_p80_ref.toFixed(2) + '× it') +
  (r.above_p80_ref ? '<p class="small"><b>Tail-risk flag:</b> launch exceeds the P80 reference; cap tested and rejected, so read as tail-sensitive — lean on p25–p75.</p>' : '') +
  kv('Score = propensity × median', pct(r.odds12, 0) + ' × ' + usd(d.launch) + ' = ' + usdFull(d.ev)) +
  kv('Formula recompute', usdFull(r.launch_value_usd) + ' × ' + r.odds12.toFixed(6) + ' = ' + usdFull(Math.round(r.launch_value_usd * r.odds12)) + ' (board: ' + usdFull(r.implied_value_usd) + ')') +
  kv('Median wait (hazard)', r.wait_months.toFixed(1) + ' months') +
  kv('Discounted EV (12%/yr)', usdFull(d.discounted) + ' (×' + r.discount_factor.toFixed(3) + ')') + '</div>' +
  '<div class="d-card"><h3>Evidence</h3>' +
  '<ul class="why">' + signals.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
  '<p class="uncertainty-line">' + esc(keyUncertainty) + '</p></div>' +
  '<div class="d-card"><h3>Uncertainty</h3>' +
  '<p class="small"><b>Model confidence</b></p>' +
  kv('Rank median (P10–P90)', r.rank_median + ' (' + r.rank_p10 + ' – ' + r.rank_p90 + ')') + kv('Top-10/25/50 freq', pct(r.rank_top10_freq, 0) + ' / ' + pct(r.rank_top25_freq, 0) + ' / ' + pct(r.rank_top50_freq, 0)) +
  kv('Band p25–p75 (primary)', usd(r.value_p25) + ' – ' + usd(r.value_p75)) + kv('Outer p10–p90 (tail)', usd(r.value_p10) + ' – ' + usd(r.value_p90)) +
  kv('Conservative EV (p10 × propensity)', usdFull(d.conservative)) +
  '<p class="small"><b>Data coverage</b></p>' +
  kv('Category value peers', r.cat_peer_n) + kv('Primary-chain peers', r.chain_peer_n + (r.chain_thin ? ' (thin; band ×1.5)' : '')) +
  kv('Listed / age', (r.listed_at || 'unknown') + (r.age_days == null ? '' : ' · ' + r.age_days + 'd')) +
  '<p class="small"><b>Peer similarity</b></p>' +
  kv('Nearest peer distance', r.peer_dist_min == null ? 'n/a' : r.peer_dist_min.toFixed(3)) + kv('Peer α / n_eff', r.peer_alpha.toFixed(2) + ' / ' + r.peer_n_eff.toFixed(1)) +
  kv('Low-n_eff fallback', r.peer_fallback ? 'curve only' : 'not applied') +
  '<p class="small">Range honesty: CV 47.1%/79.0% (nominal 50/80); WF 56.3%/72.9% — WF coverage weaker. Value WF ×1.959, CV ×3.793.</p>' +
  tierDetail(r) + '</div>' +
  '<div class="d-card"><h3>Live peers</h3>' +
  '<table class="peers"><tr><th>Protocol</th><th>TVL</th><th>Mcap</th><th>mcap/TVL</th></tr>' + peers + '</table>' +
  '<p class="small">Same-category live-token peers nearest in TVL — the prices this row is interpolated from.</p></div>' +
  '<div class="d-card"><h3>Farm economics</h3>' +
  kv('Capital ($7,500 / 12wk)', usdFull(r.farm.capital)) + kv('Hold window', r.farm.hold_days + ' days') +
  kv('Your airdrop share', pct(r.farm.user_share, 3)) +
  kv('Expected airdrop (' + scenario.alloc + '% alloc, 50% haircut)', usdFull(d.expected)) +
  kv('Gas (chain cost)', usdFull(r.farm.gas_total)) + kv('T-bill carry (' + scenario.carry + '%/yr)', usdFull(d.carry)) +
  kv('Total costs', usdFull(d.costs)) + kv('Net after carry', usdFull(d.net)) +
  kv('Active hours', (r.farm.active_hours || 0).toFixed(2)) +
  kv('Net wage (bar $' + D.farm_wage_bar + '/h)', usdFull(d.per_hour) + '/h') +
  (d.verdict === 'MARGINAL' && r.farm.wage_gap_per_hour != null
   ? '<p class="small"><b>Path to FARM:</b> wage gap ' + usdFull(r.farm.wage_gap_per_hour) + '/h; expected airdrop must rise +' + r.farm.reward_uplift_pct.toFixed(1) + '% (to ' + usdFull((D.farm_wage_bar * r.farm.active_hours) + r.farm.costs) + ') or hours fall −' + r.farm.hours_cut_pct.toFixed(1) + '% (to ' + (r.farm.net / D.farm_wage_bar).toFixed(2) + 'h). Blockers: ' + esc(r.farm.blockers.join('; ')) + '.</p>'
   : '') +
  (d.verdict !== 'MARGINAL' && r.farm.blockers && r.farm.blockers.length
   ? '<p class="small"><b>Blockers:</b> ' + esc(r.farm.blockers.join('; ')) + '.</p>'
   : '') +
  '<p class="small">Assumptions: $7,500/12wk; hours 2 + 0.25/wk (5.0h, 18 txs); gas = chain cost × 18; carry = capital × ' + scenario.carry + '%/yr × 84/365; expected = score × ' + scenario.alloc + '% allocation (scenario assumption) × pro-rata share (farmers 10% of TVL, cap 0.1%) × 50% haircut. Propensity gate ≥25%; ×0.5 leaves FARM ' + E.farm_sensitivity[0].farm_n + ', ×1.5 gives ' + E.farm_sensitivity[2].farm_n + '.</p>' +
  '</div></div>' +
  '<div class="d-card" style="margin-top:14px"><h3>Farm plan — 8 costed steps</h3><ol class="steps">' + steps + '</ol></div>';
 el.hidden = false;
 $('d-close').addEventListener('click', function () { el.hidden = true; state.selected = null; renderBoard(); });
 el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('live-body').innerHTML = D.live.map(function (r) {
 return '<tr><td><span class="pname">' + esc(r.name) + '</span></td><td>' + esc(r.category || '—') + '</td>' +
  '<td class="num">' + usd(r.tvl_usd) + '</td><td class="num">' + usd(r.mcap_usd) + '</td><td class="num">' + (r.ratio ? r.ratio.toFixed(2) + '×' : 'n/a') + '</td></tr>';
}).join('');
$('f-q').addEventListener('input', function (e) { state.q = e.target.value.trim().toLowerCase(); renderBoard(); });
$('f-cat').addEventListener('change', function (e) { state.cat = e.target.value; renderBoard(); });
$('f-chain').addEventListener('change', function (e) { state.chain = e.target.value; renderBoard(); });
$('f-verdict').addEventListener('change', function (e) { state.verdict = e.target.value; renderBoard(); });
$('f-sort').addEventListener('change', function (e) { state.sort = e.target.value; renderBoard(); });
evSlider.addEventListener('input', function () { state.minEv = sliderEv(); $('f-ev-label').textContent = state.minEv > 0 ? '≥ ' + usd(state.minEv) : 'any'; renderBoard(); });
$('board-body').addEventListener('click', function (e) {
 var tr = e.target.closest('tr[data-slug]');
 if (!tr) return;
 state.selected = tr.getAttribute('data-slug');
 renderBoard();
 if (bySlug[state.selected]) renderDetail(bySlug[state.selected]);
});
function refreshScenario() { recompute(); renderBoard(); if (state.selected && bySlug[state.selected]) renderDetail(bySlug[state.selected]); }
$('wi-alloc').addEventListener('input', function (e) { scenario.alloc = parseFloat(e.target.value); $('wi-alloc-label').textContent = scenario.alloc + '%'; refreshScenario(); });
$('wi-fdv').addEventListener('input', function (e) { scenario.fdv = parseFloat(e.target.value); $('wi-fdv-label').textContent = '×' + scenario.fdv.toFixed(2); refreshScenario(); });
$('wi-carry').addEventListener('input', function (e) { scenario.carry = parseFloat(e.target.value); $('wi-carry-label').textContent = scenario.carry + '%/yr'; refreshScenario(); });
$('wi-reset').addEventListener('click', function () {
 scenario = { alloc: 10, fdv: 1, carry: 5 };
 $('wi-alloc').value = 10; $('wi-alloc-label').textContent = '10%';
 $('wi-fdv').value = 1; $('wi-fdv-label').textContent = '×1.00';
 $('wi-carry').value = 5; $('wi-carry-label').textContent = '5%/yr';
 refreshScenario();
});
recompute();
renderBoard();
var hash = location.hash || '';
var vm = hash.match(/verdict=(FARM|MARGINAL|WAIT|SKIP)/);
if (vm) { state.verdict = vm[1]; $('f-verdict').value = vm[1]; renderBoard(); }
var dm = hash.match(/detail=([a-z0-9-]+)/);
if (dm && bySlug[dm[1]]) { state.selected = dm[1]; renderBoard(); renderDetail(bySlug[dm[1]]); }
})();
