// Launch Ledger dashboard: renders window.RADAR (data.js) with no network — board,
// detail, compare, CSV. Evidence text lives in index.html; computed figures in data.js.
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
    var cls = n < 0 ? 'neg' : 'pos';
    return '<span class="' + cls + '">' + (n > 0 ? '+' : '') + n.toFixed(1) + '%</span>';
  }

  // header + accounting from data (static HTML carries the same figures as a no-JS fallback)
  $('m-asof').textContent = D.as_of;
  $('m-total').textContent = D.lanes.total + ' protocols';
  $('m-floor').textContent = usd(D.floor_usd) + ' TVL';
  $('l-ranked').textContent = D.lanes.ranked;
  $('l-live').textContent = D.lanes.live;
  $('l-aside').textContent = D.lanes.set_aside;
  $('l-aside-parts').textContent =
    D.lanes.aside_structural + ' structural wrapped/bridged · ' + D.lanes.aside_cex + ' CEX · ' +
    D.lanes.aside_versioned + ' versioned pools · ' + D.lanes.aside_below_floor + ' below the $10M ranking floor';
  $('f-source').textContent = 'Snapshot: ' + D.source;

  // cover strip + evidence figures from the computed evidence (static HTML is the no-JS fallback)
  var E = D.evidence;
  var x3 = function (n) { return '×' + Number(n).toFixed(3); };
  var n3 = function (n) { return Number(n).toFixed(3); };
  $('c-total').textContent = D.lanes.total;
  $('c-wf-miss').textContent = x3(E.wf_miss);
  $('c-wf-base').textContent = x3(E.wf_baseline_miss);
  $('c-wf-auc').textContent = n3(E.odds_wf_auc);
  $('c-wf-brier').textContent = n3(E.odds_wf_brier);
  $('c-checks').textContent = E.self_checks.passed + '/' + E.self_checks.total;
  $('ev-formula').textContent = E.value_formula;
  $('ev-tier1').textContent = E.tier1_n;
  $('ev-tier2').textContent = E.tier2_n;
  $('ev-thin').textContent = E.chain_thin_n;
  $('ev-farmbar').textContent = E.farm_net_bar;
  $('ev-checks').textContent = E.self_checks.passed + '/' + E.self_checks.total;
  $('c-peers').textContent = E.peer_n;
  if (D.integrity) {
    var setHash = function (id, h) { var el = $(id); if (el) { el.textContent = String(h).slice(0, 16) + '…'; el.title = h; } };
    setHash('i-data', D.integrity.dataset_sha256);
    setHash('i-build', D.integrity.build_sha256);
    $('i-model').textContent = D.integrity.model_version;
    $('i-asof').textContent = D.integrity.as_of;
    $('i-checks').textContent = D.integrity.checks;
  }

  // full variant grids render from evidence (static HTML keeps the headline rows)
  var vv = $('value-variants');
  if (vv && E.value_variants) {
    vv.innerHTML = '<tr><th>Variant</th><th>WF</th><th>CV</th></tr>' + E.value_variants.map(function (v) {
      return '<tr' + (v.kept ? ' class="kept"' : '') + '><td>' + esc(v.label) + '</td><td>' + x3(v.wf_miss) + '</td><td>' + x3(v.cv_miss) + '</td></tr>';
    }).join('');
  }
  var ov = $('odds-variants');
  if (ov && E.odds_variants) {
    ov.innerHTML = '<tr><th>Feature set</th><th>CV AUC/Brier</th><th>WF AUC</th><th>WF Brier</th></tr>' + E.odds_variants.map(function (v) {
      return '<tr><td>' + esc(v.label) + '</td><td>' + n3(v.cv_auc) + '/' + n3(v.cv_brier) + '</td><td>' + n3(v.wf_auc) + '</td><td>' + n3(v.wf_brier) + '</td></tr>';
    }).join('');
  }

  // methodology case study fills from the current #1 row (static HTML is the fallback)
  var r0 = D.rows[0];
  if (r0) {
    $('cs-name').textContent = r0.name;
    $('cs-name2').textContent = r0.name;
    $('cs-cat').textContent = r0.category || 'uncategorized';
    $('cs-tvl').textContent = usd(r0.tvl_usd);
    $('cs-age').textContent = r0.age_days == null ? 'undated' : r0.age_days + ' days';
    $('cs-pct').textContent = Math.round((r0.tvl_pct_category || 0) * 100) + 'th';
    $('cs-size').textContent = usd(r0.size_value_usd);
    $('cs-offset').textContent = '×' + r0.offset_mult.toFixed(2);
    $('cs-curve').textContent = usd(r0.size_value_usd * r0.offset_mult);
    $('cs-neff').textContent = r0.peer_n_eff == null ? 'n/a' : r0.peer_n_eff.toFixed(1);
    $('cs-peer').textContent = r0.peer_value_usd == null ? 'n/a' : usd(r0.peer_value_usd);
    $('cs-alpha').textContent = r0.peer_alpha == null ? '0' : r0.peer_alpha.toFixed(2);
    $('cs-launch').textContent = usd(r0.launch_value_usd);
    $('cs-odds').textContent = pct(r0.odds12, 0);
    $('cs-ev').textContent = usd(r0.implied_value_usd);
    $('cs-disc').textContent = usd(r0.discounted_ev_usd);
    $('cs-net').textContent = usd(r0.farm.net);
  }

  var state = { q: '', cat: '', chain: '', verdict: '', minEv: 0, sort: 'ev', selected: null, compare: [] };

  // What-if scenario: recomputes EV, farm nets, verdicts and ranks live from data.js fields.
  // Base case (alloc 5%, FDV x1, hurdle 12%) reproduces the shipped model exactly.
  var scenario = { alloc: 5, fdv: 1, hurdle: 12 };
  function scenarioActive() { return scenario.alloc !== 5 || scenario.fdv !== 1 || scenario.hurdle !== 12; }
  function derive(r) {
    var ev = Math.round(r.implied_value_usd * scenario.fdv);
    var expected = ev * r.farm.user_share * 0.5 * (scenario.alloc / 5);
    var costs = r.farm.gas_total + r.farm.capital * (scenario.hurdle / 100) * (r.farm.hold_days / 365);
    var net = expected - costs;
    var perHour = net / (2 + (r.farm.hold_days / 7) * 0.25);
    var falling = (r.change_7d != null && r.change_7d <= -15);
    var verdict = falling && net > 0 ? 'WAIT'
      : net >= D.farm_net_bar && perHour >= 1.5 && r.odds12 >= 0.25 && r.farm.hold_days <= 180 ? 'FARM'
      : net > 0 ? 'MARGINAL' : falling ? 'WAIT' : 'SKIP';
    return {
      base: r, slug: r.slug, ev: ev, launch: Math.round(r.launch_value_usd * scenario.fdv),
      conservative: Math.round(r.conservative_ev_usd * scenario.fdv),
      discounted: Math.round(ev * r.discount_factor),
      expected: expected, costs: costs, net: net, per_hour: perHour, verdict: verdict, srank: 0
    };
  }
  var derived = [];
  var bySlug = {};
  function recompute() {
    derived = D.rows.map(derive);
    derived.slice().sort(function (a, b) { return b.ev - a.ev || a.base.rank - b.base.rank; })
      .forEach(function (d, i) { d.srank = i + 1; });
    bySlug = {};
    derived.forEach(function (d) { bySlug[d.slug] = d; });
    maxEv = derived.reduce(function (m, d) { return Math.max(m, d.ev); }, 0);
    $('wi-banner').hidden = !scenarioActive();
    state.minEv = sliderEv();
    $('f-ev-label').textContent = state.minEv > 0 ? '≥ ' + usd(state.minEv) : 'any';
  }

  // filter options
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
    var keyFn = {
      ev: function (d) { return d.ev; },
      conservative: function (d) { return d.conservative; },
      discounted: function (d) { return d.discounted; },
      tvl: function (d) { return d.base.tvl_usd; },
      odds: function (d) { return d.base.odds12; },
      launch: function (d) { return d.launch; }
    }[state.sort];
    rows.sort(function (a, b) { return keyFn(b) - keyFn(a) || a.srank - b.srank; });
    return rows;
  }

  function renderBoard() {
    var rows = filtered();
    $('f-count').textContent = rows.length + ' of ' + D.rows.length + ' ranked protocols';
    $('board-empty').hidden = rows.length > 0;
    $('board-body').innerHTML = rows.map(function (d) {
      var r = d.base;
      var cmp = state.compare.indexOf(r.slug) >= 0;
      return '<tr data-slug="' + esc(r.slug) + '"' + (state.selected === r.slug ? ' class="selected"' : '') + '>' +
        '<td><input type="checkbox" class="cmp" data-slug="' + esc(r.slug) + '"' + (cmp ? ' checked' : '') + ' aria-label="Compare ' + esc(r.name) + '"></td>' +
        '<td class="num">' + d.srank + '</td>' +
        '<td><span class="pname">' + esc(r.name) + '</span>' + (r.watchlist ? '<span class="watch">watchlist</span>' : '') +
        tierBadge(r) +
        '<span class="psub">' + esc(r.chains.slice(0, 3).join(', ')) + (r.age_days != null ? ' · ' + r.age_days + 'd old' : '') + '</span></td>' +
        '<td>' + esc(r.category || '—') + '</td>' +
        '<td class="num">' + usd(r.tvl_usd) + '</td>' +
        '<td class="num">' + usd(d.launch) + '</td>' +
        '<td class="num">' + pct(r.odds12, 0) + '</td>' +
        '<td class="num"><b>' + usd(d.ev) + '</b></td>' +
        '<td class="num">' + usd(d.conservative) + '</td>' +
        '<td class="num">' + usd(d.discounted) + '</td>' +
        '<td><span class="chip ' + d.verdict + '">' + d.verdict + '</span></td>' +
        '<td><span class="chip act-' + r.action + '">' + r.action + '</span></td>' +
        '<td class="num band">' + r.rank_p10 + '–' + r.rank_p90 + '</td>' +
        '<td class="num">' + chg(r.change_7d) + '</td></tr>';
    }).join('');
  }

  function kv(k, v) { return '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>'; }

  function tierBadge(r) {
    if (r.tier === 1) return '<span class="tier tier1" title="Tighter p25–p75 EV interval overlaps the leader’s — statistically tied even on the tighter band">Tier 1</span>';
    if (r.tier === 2) return '<span class="tier tier2" title="Wider p10–p90 EV interval overlaps the leader’s, but the tighter p25–p75 interval does not">Tier 2</span>';
    return '';
  }

  function tierDetail(r) {
    var leader = D.rows[0];
    var tight = usd(r.value_p25 * r.odds12) + ' – ' + usd(r.value_p75 * r.odds12);
    var leaderTight = usd(leader.value_p25 * leader.odds12) + ' – ' + usd(leader.value_p75 * leader.odds12);
    var wide = usd(r.value_p10 * r.odds12) + ' – ' + usd(r.value_p90 * r.odds12);
    if (r.tier === 1 && r.rank === 1) {
      return '<p class="small"><b>Tier 1</b> — this is the base-model leader. Tier 1 rows overlap its tighter p25–p75 EV interval (' + leaderTight + '); Tier 2 rows overlap only the wider p10–p90 interval.</p>';
    }
    if (r.tier === 1) {
      return '<p class="small"><b>Tier 1</b> — statistically tied with the leader even on the tighter p25–p75 band: this row’s interquartile EV interval (' + tight + ') overlaps #1’s (' + leaderTight + '), so the gap is inside the model’s tighter uncertainty range.</p>';
    }
    if (r.tier === 2) {
      return '<p class="small"><b>Tier 2</b> — this row’s wider EV interval (' + wide + ', p10–p90 × odds) overlaps #1’s, but its tighter p25–p75 interval (' + tight + ') does not: a possible neighbour, not a statistical tie on the tighter band.</p>';
    }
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
      FARM: 'expected net clears the $' + D.farm_net_bar + ' bar and $1.50 per active hour after gas, the ' + scenario.hurdle + '% crypto-native hurdle and a 50% dilution haircut, with 12-month propensity over 25% and payback inside the hold.',
      MARGINAL: 'expected airdrop beats costs, but the net, hourly rate or odds miss a FARM bar — size small or wait for a stronger signal.',
      WAIT: 'TVL fell at least 15% in 7 days; the exit rule says wait for the slide to stop before farming.',
      SKIP: 'expected airdrop does not cover gas plus the ' + scenario.hurdle + '% hurdle at this capital size.'
    }[d.verdict];
    var catPct = Math.round((r.tvl_pct_category || 0) * 100);
    var baseRate = Math.round(((D.evidence && D.evidence.odds_base_rate) || 0.549) * 100);
    var signals = [];
    signals.push('TVL sits at the ' + catPct + 'th percentile of ' + (r.category || 'its category') + ' protocols in the snapshot');
    if (r.chain_peer_rate != null) signals.push('Primary-chain peers record tokens ' + pct(r.chain_peer_rate, 0) + ' of the time (n=' + r.chain_peer_n + ') vs a ' + baseRate + '% base rate');
    else signals.push('No primary-chain peers in the snapshot — chain evidence is absent, not negative');
    if (r.age_days == null) signals.push('No listed date in the snapshot — age features fall back to the median');
    else if (r.age_days >= 180 && r.age_days <= 730) signals.push('Age ' + r.age_days + 'd sits in the 180–730d window where the fitted model sees launch propensity peak');
    else if (r.age_days < 180) signals.push('Only ' + r.age_days + 'd old — young; its odds lean on TVL velocity more than age');
    else if (r.age_days > 1095) signals.push('Over 3 years old without a token — the model discounts late launches');
    else signals.push('Age ' + r.age_days + 'd, past the 180–730d peak window');
    if (r.category_rate != null) signals.push('Category peers launch ' + pct(r.category_rate, 0) + ' of the time (n=' + r.category_n + ')');
    if (r.drivers.length) signals.push('Strongest model driver: ' + r.drivers[0].label + ' (' + (r.drivers[0].push > 0 ? '+' : '') + r.drivers[0].push.toFixed(2) + ' logit push)');
    var bandX = r.value_p10 > 0 ? (r.value_p90 / r.value_p10) : 0;
    var keyUncertainty = r.chain_thin
      ? 'Key uncertainty: thin chain evidence (n=' + r.chain_peer_n + ' peers) — the value band is widened ×1.5 and the chain-level launch climate is barely observed.'
      : 'Key uncertainty: the launch-value band spans ×' + bandX.toFixed(1) + ' (p10–p90), so EV is a range, not a point.';
    var curveLaunch = r.size_value_usd * r.offset_mult;
    el.innerHTML =
      '<button class="close-x" id="d-close" type="button">Close</button>' +
      '<h2>#' + d.srank + ' ' + esc(r.name) + (r.watchlist ? '<span class="watch">watchlist</span>' : '') + '</h2>' +
      '<p class="small">' + esc(r.category || 'Uncategorized') + ' · ' + esc(r.chains.join(', ')) + ' · listed ' + esc(r.listed_at || 'unknown') +
      (r.age_days != null ? ' (' + r.age_days + ' days before the snapshot)' : '') + ' · 7d TVL ' + (r.change_7d == null ? 'n/a' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + '</p>' +
      '<p class="verdict-line"><span class="chip ' + d.verdict + '">' + d.verdict + '</span> <span class="chip act-' + r.action + '">' + r.action + '</span> Score (propensity × median value) <b>' + usdFull(d.ev) + '</b> — ' + verdictWhy + '</p>' +
      '<div class="d-grid">' +
      '<div class="d-card"><h3>Probability breakdown</h3>' +
      kv('Snapshot-token propensity (model score)', pct(r.odds_life)) +
      kv('Category peer token rate', r.category_rate == null ? 'n/a' : pct(r.category_rate)) +
      kv('Chain peers (primary chain, leave-one-out)', r.chain_peer_rate == null ? 'n/a (n=' + r.chain_peer_n + ')' : pct(r.chain_peer_rate) + ' record a token (n=' + r.chain_peer_n + ')') +
      kv('Structural haircut', r.structural_multiplier < 1 ? '×' + r.structural_multiplier : 'none') +
      kv('Token odds, 12m planning window (propensity, after haircut)', pct(r.odds12)) +
      '<p class="small">Label: token presence at the snapshot (mcap, gecko_id or symbol recorded). No launch dates, so the 12-month figure is a planning-window propensity, not a probability validated against realized 12-month launches.</p>' +
      (r.structural_reason !== 'none' ? '<p class="small">' + esc(r.structural_reason) + '.</p>' : '') +
      '<p class="small">Strongest drivers (logit push, + raises odds):</p>' + drivers +
      '</div>' +
      '<div class="d-card"><h3>Valuation breakdown</h3>' +
      kv('TVL', usdFull(r.tvl_usd)) +
      kv('Size-curve value at this TVL', usd(r.size_value_usd)) +
      kv('Category offset ×', r.offset_mult.toFixed(2)) +
      kv('Retransformation scale (median-optimal)', '×' + r.smearing.toFixed(2)) +
      kv('Curve launch value', usd(curveLaunch)) +
      (r.peer_value_usd != null ? kv('Local peer estimate (α=' + r.peer_alpha.toFixed(2) + ', n_eff=' + r.peer_n_eff.toFixed(1) + ')', usd(r.peer_value_usd)) : '') +
      kv('Conditional median launch value', usdFull(d.launch)) +
      kv('Score = propensity × median value', pct(r.odds12, 0) + ' × ' + usd(d.launch) + ' = ' + usdFull(d.ev)) +
      kv('Median wait to launch (constant hazard)', r.wait_months.toFixed(1) + ' months') +
      kv('EV after time discount (12%/yr)', usdFull(d.discounted) + ' (×' + r.discount_factor.toFixed(3) + ')') +
      '</div>' +
      '<div class="d-card"><h3>Why this protocol — evidence</h3>' +
      '<ul class="why">' + signals.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<p class="uncertainty-line">' + esc(keyUncertainty) + '</p>' +
      '</div>' +
      '<div class="d-card"><h3>Uncertainty</h3>' +
      kv('Launch value band (p10–p90, base model)', usd(r.value_p10) + ' – ' + usd(r.value_p90)) +
      kv('Launch value interquartile band (p25–p75)', usd(r.value_p25) + ' – ' + usd(r.value_p75)) +
      (r.chain_thin ? '<p class="small">Thin chain evidence — band widened ×1.5: fewer than 5 snapshot peers share this protocol’s primary chain, so the bootstrap band is stretched in log space before use.</p>' : '') +
      kv('Conservative EV (p10 launch value × propensity)', usdFull(d.conservative)) +
      kv('Rank band (bootstrap, base model)', r.rank_p10 + ' – ' + r.rank_p90) +
      '<p class="small">Value-model honesty: walk-forward ×2.032 but CV ×3.949 (curve ×3.341) — locality helps forward in time, hurts random folds; the CV regression is the price of the WF gain.</p>' +
      tierDetail(r) +
      '</div>' +
      '<div class="d-card"><h3>Nearest live peers</h3>' +
      '<table class="peers"><tr><th>Protocol</th><th>TVL</th><th>Mcap</th><th>mcap/TVL</th></tr>' + peers + '</table>' +
      '<p class="small">Same-category live-token protocols nearest in TVL — the market prices this row is interpolated from.</p></div>' +
      '<div class="d-card"><h3>Farm economics</h3>' +
      kv('Capital (≤0.05% of TVL)', usdFull(r.farm.capital)) +
      kv('Hold window', r.farm.hold_days + ' days') +
      kv('Your share of a pro-rata airdrop', pct(r.farm.user_share, 3)) +
      kv('Expected airdrop (' + scenario.alloc + '% allocation, after 50% dilution haircut)', usdFull(d.expected)) +
      kv('Costs (gas ' + usdFull(r.farm.gas_total) + ' + ' + scenario.hurdle + '% hurdle)', usdFull(d.costs)) +
      kv('Net', usdFull(d.net)) +
      kv('Net per active hour', usdFull(d.per_hour)) +
      '</div></div>' +
      '<div class="d-card" style="margin-top:14px"><h3>Farm plan — 8 costed steps</h3><ol class="steps">' + steps + '</ol></div>';
    el.hidden = false;
    $('d-close').addEventListener('click', function () { el.hidden = true; state.selected = null; renderBoard(); });
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderCompare() {
    var box = $('compare');
    if (state.compare.length === 0) { box.hidden = true; return; }
    var rows = state.compare.map(function (slug) { return bySlug[slug]; }).filter(Boolean);
    var fields = [
      ['Rank', function (d) { return '#' + d.srank + ' (' + d.base.rank_p10 + '–' + d.base.rank_p90 + ')'; }],
      ['TVL', function (d) { return usd(d.base.tvl_usd); }],
      ['Launch value', function (d) { return usd(d.launch); }],
      ['Token odds (propensity)', function (d) { return pct(d.base.odds12, 0); }],
      ['Score (propensity × median value)', function (d) { return usd(d.ev); }],
      ['Conservative EV (p10)', function (d) { return usd(d.conservative); }],
      ['EV after time discount', function (d) { return usd(d.discounted); }],
      ['Verdict', function (d) { return d.verdict; }],
      ['Farm net', function (d) { return usdFull(d.net); }],
      ['Net / hour', function (d) { return usdFull(d.per_hour); }]
    ];
    $('compare-body').innerHTML = '<table><tr><th></th>' + rows.map(function (d) { return '<th>' + esc(d.base.name) + '</th>'; }).join('') + '</tr>' +
      fields.map(function (f) { return '<tr><td>' + f[0] + '</td>' + rows.map(function (d) { return '<td>' + f[1](d) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    box.hidden = false;
  }

  // live anchors
  $('live-body').innerHTML = D.live.map(function (r) {
    return '<tr><td><span class="pname">' + esc(r.name) + '</span></td><td>' + esc(r.category || '—') + '</td>' +
      '<td class="num">' + usd(r.tvl_usd) + '</td><td class="num">' + usd(r.mcap_usd) + '</td><td class="num">' + (r.ratio ? r.ratio.toFixed(2) + '×' : 'n/a') + '</td></tr>';
  }).join('');

  // events
  $('f-q').addEventListener('input', function (e) { state.q = e.target.value.trim().toLowerCase(); renderBoard(); });
  $('f-cat').addEventListener('change', function (e) { state.cat = e.target.value; renderBoard(); });
  $('f-chain').addEventListener('change', function (e) { state.chain = e.target.value; renderBoard(); });
  $('f-verdict').addEventListener('change', function (e) { state.verdict = e.target.value; renderBoard(); });
  $('f-sort').addEventListener('change', function (e) { state.sort = e.target.value; renderBoard(); });
  evSlider.addEventListener('input', function () {
    state.minEv = sliderEv();
    $('f-ev-label').textContent = state.minEv > 0 ? '≥ ' + usd(state.minEv) : 'any';
    renderBoard();
  });
  $('board-body').addEventListener('click', function (e) {
    var cmp = e.target.closest('.cmp');
    if (cmp) {
      var slug = cmp.getAttribute('data-slug');
      var at = state.compare.indexOf(slug);
      if (cmp.checked && at < 0) {
        if (state.compare.length >= 3) { cmp.checked = false; return; }
        state.compare.push(slug);
      } else if (!cmp.checked && at >= 0) state.compare.splice(at, 1);
      renderCompare();
      return;
    }
    var tr = e.target.closest('tr[data-slug]');
    if (!tr) return;
    var slug2 = tr.getAttribute('data-slug');
    state.selected = slug2;
    renderBoard();
    if (bySlug[slug2]) renderDetail(bySlug[slug2]);
  });
  $('cmp-clear').addEventListener('click', function () { state.compare = []; renderCompare(); renderBoard(); });
  $('btn-csv').addEventListener('click', function () {
    var rows = filtered();
    var head = 'rank,slug,name,category,chains,tvl_usd,change_7d,launch_value_usd,odds_12m,implied_value_usd,conservative_ev_usd,discounted_ev_usd,wait_months,tier,chain_peer_rate,chain_peer_n,chain_thin,value_p10,value_p25,value_p75,value_p90,rank_p10,rank_p90,verdict,action,farm_net_usd,farm_net_per_hour,structural_multiplier,category_token_rate,peer_value_usd,peer_alpha,peer_n_eff,tvl_pct_category';
    var lines = rows.map(function (d) {
      var r = d.base;
      return [d.srank, r.slug, '"' + r.name.replace(/"/g, '""') + '"', '"' + (r.category || '') + '"', '"' + r.chains.join(';') + '"',
        r.tvl_usd, r.change_7d == null ? '' : r.change_7d, d.launch, r.odds12, d.ev,
        d.conservative, d.discounted, r.wait_months, r.tier,
        r.chain_peer_rate == null ? '' : r.chain_peer_rate, r.chain_peer_n, r.chain_thin ? 1 : 0,
        r.value_p10, r.value_p25, r.value_p75, r.value_p90, r.rank_p10, r.rank_p90, d.verdict, r.action, d.net.toFixed(2), d.per_hour.toFixed(2),
        r.structural_multiplier, r.category_rate == null ? '' : r.category_rate,
        r.peer_value_usd == null ? '' : r.peer_value_usd, r.peer_alpha == null ? '' : r.peer_alpha, r.peer_n_eff == null ? '' : r.peer_n_eff, r.tvl_pct_category].join(',');
    });
    var blob = new Blob([head + '\n' + lines.join('\n') + '\n'], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'launch-ledger-board.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // what-if wiring: any slider change recomputes the board, compare strip and open detail
  function refreshScenario() {
    recompute();
    renderBoard();
    renderCompare();
    if (state.selected && bySlug[state.selected]) renderDetail(bySlug[state.selected]);
  }
  $('wi-alloc').addEventListener('input', function (e) {
    scenario.alloc = parseFloat(e.target.value);
    $('wi-alloc-label').textContent = scenario.alloc + '%';
    refreshScenario();
  });
  $('wi-fdv').addEventListener('input', function (e) {
    scenario.fdv = parseFloat(e.target.value);
    $('wi-fdv-label').textContent = '×' + scenario.fdv.toFixed(2);
    refreshScenario();
  });
  $('wi-hurdle').addEventListener('input', function (e) {
    scenario.hurdle = parseFloat(e.target.value);
    $('wi-hurdle-label').textContent = scenario.hurdle + '%/yr';
    refreshScenario();
  });
  $('wi-reset').addEventListener('click', function () {
    scenario = { alloc: 5, fdv: 1, hurdle: 12 };
    $('wi-alloc').value = 5; $('wi-alloc-label').textContent = '5%';
    $('wi-fdv').value = 1; $('wi-fdv-label').textContent = '×1.00';
    $('wi-hurdle').value = 12; $('wi-hurdle-label').textContent = '12%/yr';
    refreshScenario();
  });

  recompute();
  renderBoard();

  // deep links for screenshots: #detail=<slug> opens a protocol, #verdict=FARM presets the filter
  var hash = location.hash || '';
  var vm = hash.match(/verdict=(FARM|MARGINAL|WAIT|SKIP)/);
  if (vm) { state.verdict = vm[1]; $('f-verdict').value = vm[1]; renderBoard(); }
  var dm = hash.match(/detail=([a-z0-9-]+)/);
  if (dm && bySlug[dm[1]]) {
    state.selected = dm[1];
    renderBoard();
    renderDetail(bySlug[dm[1]]);
  }
})();
