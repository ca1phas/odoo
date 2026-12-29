function ReplenishmentInformation({ formData, env }) {
  // Why a reordering rule orders, and until which day it looks: the days one by one, Min and Max against what was used, the vendors and the warehouses it can be ordered from.
  // Read live in the browser; no workflow runs. Min and Max above this field are saved by the window itself. A vendor or a route that is chosen here is written on the rule.
  const mem = useRef({ unit: {}, demand: {} }).current;
  /* engine */
  const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', VIEW = '6ac3cd8f0e590eb436fe40ff', ORDER = '6b2ae4643c113f17705fae0c';                                      // the button Order of Reordering Rules
  const W = { rule: '6ac325100e590eb436fe2eff', variant: '6aa90c161204328eb1af1b82', unit: '6aa8d14d4a73a3142152d3f6', leg: '6ac324096f62fbbb4fe6e66e', price: '6b253092ee32e0febcedc01a', line: '6b1fa8ada62994a5e39a2c66', po: '6b1fa8816833155b66a6260a',
    company: '6ad980d7021d1ae0606cc6d8', route: '6ac3222e5e337edf2bf1bdda', warehouse: '6ac3227b896787ba363048f6', stock: '6ac323b20e590eb436fe2e1c', move: '6ac3228d6f62fbbb4fe6e613', bill: '6b200b77050e3b2a11d0d347' };
  const R = { name: '6ac32516896787ba36304a80', product: '6ac3276c91143e1169ecc267', unit: '6ac555056f62fbbb4fe7184d', warehouse: '6ac3276c91143e1169ecc271', place: '6ac3276c91143e1169ecc265', min: '6ac32516896787ba36304a81', max: '6ac32516896787ba36304a82',
    trigger: '6ac32516896787ba36304a83', route: '6ac3276c91143e1169ecc26d', vendor: '6b221f067b41a95eb723bcf2', manual: '6ac32516896787ba36304a86', bill: '6b2b5d5a60452c88e556e9d2', hand: '6ac32516896787ba36304a88', forecast: '6ac32516896787ba36304a89', computed: '6ac32516896787ba36304a87',
    deadline: '6b2a1f50bb0a1fd6d9c16d23', said: '6ac5ba6e0e590eb436fe66f4', at: '6ac5ba6e0e590eb436fe66f5', buys: '6b2a1ff360452c88e554f671', run: '6b3179b360452c88e55b3bb6', po: '6b221f067b41a95eb723bcf4', mo: '6b2b5d5a60452c88e556e9d4', transfer: '6ac5ba6e0e590eb436fe66f2' };
  const DOC = { po: W.po + '/6b1fb87d6833155b66a62c06', mo: '6b200bba6833155b66a63a2e/6b201308a62994a5e39a434e', transfer: '6ac303825e337edf2bf1b7b4/6ac303825e337edf2bf1b7b8' };              // sheet and view an ordered document opens in
  const V = { template: '6aa90c7d4a22ad87b728e9f0', unit: '6aa90c9f4a22ad87b728e9fa', factor: '6b2a24cd60452c88e554f910', name: '6aa90cd04720c515252bf923' }, FACTOR = '6aa8d19a4a22ad87b728cb79', UNIT = '6aa8d14d4a73a3142152d3f7';            // of a unit: how many base units it holds, its name
  const G = { name: '6ac3240991143e1169ecc11c', action: '6ac3240991143e1169ecc11e', from: '6ac327670e590eb436fe2fe6', to: '6ac327670e590eb436fe2fe4', method: '6ac3240991143e1169ecc120', route: '6ac327670e590eb436fe2fec', sequence: '6ac3240991143e1169ecc11f', days: '6ac3240991143e1169ecc121', active: '6ac3240991143e1169ecc11d' };
  const P = { vendor: '6b2530923c113f17705cf19a', template: '6b2530a74c38d63d3e7c9448', variant: '6b25309e3c113f17705cf1b7', min: '6b2530a14c38d63d3e7c92c1', unit: '6b2a1f493c113f17705ee129', price: '6b2530a260452c88e5530d30', currency: '6b2b3ff460452c88e5567e24', discount: '6b2a1f4a3c113f17705ee131',
    days: '6b2530a460452c88e5530d33', sequence: '6b2530a560452c88e5530d4d', start: '6b2a1f4aee32e0febcefbd9c', end: '6b2a1f4b60452c88e554f617' };
  const B = { template: '6b1ffba2e65be97d24838315', state: '6b1fda2ca62994a5e39a35a6', order: '6b1fa8d9a62994a5e39a2c82', vendor: '6b1fa881a62994a5e39a2c22', date: '6b1fa881a62994a5e39a2c25' }, BOUGHT = '0a9b5b45-1744-4211-b0e2-084338acd1d6';
  const C = { name: '', horizon: '6b2a1f554c38d63d3e7e8c20', days: '6b31a5ff60452c88e55b4466' }, KEY = '6ae0423bfe0c0b51fb8ef0e7', ROUTE = '6ac3222f0e590eb436fe2cec', INUSE = '6ac3222f0e590eb436fe2ced';     // of a route: its system key, its name, active
  const H = { name: '6ac322a5896787ba36304902', from: '6ac3276c6f62fbbb4fe6e765', stock: '6b30f1bc60452c88e55b2493', horizon: '6b33dbca4c38d63d3e891393', days: '6b33dbcb4c38d63d3e891395' }, Q = { product: '6ac3276091143e1169ecc22d', place: '6ac3276091143e1169ecc225', free: '6ac323b70e590eb436fe2e2a', kind: '6ac3cb640e590eb436fe40e7' }, INTERNAL = '0dd190ef-13b5-416f-8ef0-cb9345fcdb6c';
  const M = { product: '6ac327555e337edf2bf1bf62', demand: '6ac322a60e590eb436fe2d92', done: '6ac322a60e590eb436fe2d93', unit: '6ac327555e337edf2bf1bf66', state: '6ac322a60e590eb436fe2d95', date: '6ac322a60e590eb436fe2d96', src: '6b10cb06a62994a5e396e976', dst: '6b10cb06a62994a5e396e977' };
  const N = { template: '6b200b777b41a95eb722be1b', variant: '6b200b777b41a95eb722be1d', type: '6b200b777b41a95eb722be21', active: '6b200b777b41a95eb722be26' }, MAKE = '0629da3d-af1d-496a-9b9d-0aaad8997fa0', AUTO = '75a66a34-f4a3-4925-8db1-e93eb312a6f8';
  const DONE = '970f8058-d510-473a-aaa6-790ff3cfdedd', COUNTED = [DONE, 'ff0416ef-1704-40e2-bb10-2986f3d4c109', '04ccb09a-47a4-41c0-a1c4-7fb70cc49bc8', 'ff0efd4d-21aa-4916-b3db-1149ca11dbff'];     // Done, Waiting, Partially Available, Ready
  const CUSTOMER = '139be971-1b40-41e1-8905-f9e333ec7303', WORKSHOP = '1c99b243-7437-49ad-922c-8b9572ac73e5', MOST = 5000;
  const PERIODS = [['one_week', 'Last 7 days'], ['one_month', 'Last 30 days'], ['three_months', 'Last 3 months'], ['one_year', 'Last 12 months'], ['last_year', 'Same month last year'], ['last_year_2', 'Next month last year'], ['last_year_3', 'After next month last year'], ['last_year_quarter', 'Last year quarter']];
  const num = (v) => parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')) || 0;
  const r2 = (x) => Math.round(x * 100) / 100, r4 = (x) => Math.round(x * 10000) / 10000;
  const all = (v) => { if (Array.isArray(v)) return v; try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const one = (v) => all(v)[0] || {}, key = (v) => String(all(v)[0] || '');
  const uniq = (a) => [...new Set(a)].filter(Boolean);
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const plus = (d, n) => { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + Math.round(n)); return iso(t); };
  const relIn = (controlId, values) => ({ controlId, dataType: 29, spliceType: 1, filterType: 24, values });
  const isOne = (controlId, values, dataType) => ({ controlId, dataType: dataType || 11, spliceType: 1, filterType: 2, values });
  const ticked = (controlId) => ({ controlId, dataType: 36, spliceType: 1, filterType: 2, value: '1', values: ['1'] });
  const api = (act, p) => window.parent.mdyAPI('Worksheet', act, p);

  async function rows(worksheetId, filterControls, sort, most) {             // asked the way a record picker asks (getType 7): every record with every field, for a person with a role as far as the role goes
    const out = []; out.cut = false;
    for (let pageIndex = 1; ; pageIndex++) {
      const r = await api('GetFilterRows', { worksheetId, viewId: '', getType: 7, pageSize: 500, pageIndex, searchType: 1, status: 1, keyWords: '', filterControls, sortControls: sort || [] });
      if (!r || r.resultCode !== 1) throw new Error('not readable');
      out.push(...(r.data || []));
      if ((r.data || []).length < 500) return out;
      if (out.length >= (most || 2000)) { out.cut = true; return out; }
    }
  }
  async function detail(worksheetId, rowId) {                                // one record with all its fields
    const r = await api('GetRowDetail', { worksheetId, rowId, getType: 1 }), d = (r && (r.rowData || (r.data && r.data.rowData))) || '{}';
    return typeof d === 'string' ? JSON.parse(d) : d;
  }
  async function factors(ids) {                                              // how many base units one unit holds
    const miss = uniq(ids).filter((i) => !(i in mem.unit)); if (!miss.length) return;
    const got = await rows(W.unit, [isOne('rowid', miss, 2)]).catch(() => []); miss.forEach((i) => { mem.unit[i] = num((got.find((u) => u.rowid === i) || {})[FACTOR]); });
  }

  // The vendor price as the replenishment takes it: valid today, enough quantity, the first vendor by sequence, of that vendor the lowest price per unit.
  const each = (s, base) => s.price / (s.fac || base) * base * (1 - s.disc / 100);
  function select(list, qty, date, base) {
    const ok = list.filter((s) => !(s.start && s.start > date) && !(s.end && s.end < date) && (qty === null || qty * base / (s.fac || base) >= s.min - 0.00005));
    return ok.length ? ok.filter((s) => s.vendor === ok[0].vendor).sort((a, b) => each(a, base) - each(b, base) || a.seq - b.seq || a.i - b.i)[0] : null;
  }
  async function pricesOf(template, variant) {
    const got = await rows(W.price, [relIn(P.template, [template])]); await factors(got.map((r) => one(r[P.unit]).sid));
    return got.map((r, i) => ({ id: r.rowid, i, vendor: one(r[P.vendor]).sid || '', name: one(r[P.vendor]).name || '', variant: one(r[P.variant]).sid || '', variantName: one(r[P.variant]).name || '', min: num(r[P.min]), unit: one(r[P.unit]).name || '', fac: mem.unit[one(r[P.unit]).sid] || 0, price: num(r[P.price]),
      currency: one(r[P.currency]).name || '', disc: num(r[P.discount]), days: num(r[P.days]), seq: r[P.sequence] === '' || r[P.sequence] === undefined ? 1 : num(r[P.sequence]), start: String(r[P.start] || '').slice(0, 10), end: String(r[P.end] || '').slice(0, 10) }))
      .filter((s) => !s.variant || s.variant === variant).sort((a, b) => a.seq - b.seq || b.min - a.min || a.price - b.price || a.i - b.i);
  }
  async function lastBuys(template) {                                        // the newest confirmed purchase order of each vendor for this product
    const got = await rows(W.line, [relIn(B.template, [template]), isOne(B.state, [BOUGHT])], [{ controlId: 'ctime', datatype: 16, isAsc: false }], 1000), ids = uniq(got.map((l) => one(l[B.order]).sid)), last = {};
    for (let i = 0; i < ids.length; i += 200) (await rows(W.po, [isOne('rowid', ids.slice(i, i + 200), 2)])).forEach((o) => { const v = one(o[B.vendor]).sid, d = String(o[B.date] || '').slice(0, 10); if (v && d > (last[v] || '')) last[v] = d; });
    return last;
  }
  const legsOf = async (routes) => (await rows(W.leg, [relIn(G.route, routes), ticked(G.active)], [{ controlId: 'ctime', datatype: 16, isAsc: true }])).filter((r) => !/^0e1afead/.test(key(r[G.action])))      // active rules, without Push To
    .map((r) => ({ id: r.rowid, route: one(r[G.route]).sid || '', name: r[G.name] || '', action: key(r[G.action]), from: one(r[G.from]).name || '', to: one(r[G.to]).name || '', method: key(r[G.method]), seq: num(r[G.sequence]), days: num(r[G.days]) }));
  function way(legs, place, buys) {                                          // the rules that trigger one another on the way to this place: their days, and whether the goods are bought, made or come from stock
    const used = [];
    const near = (p) => {                                                    // the rule into the place, or into the nearest one above it
      const up = []; for (let q = p; q;) { up.push(q); const i = q.lastIndexOf('/'); q = i > 0 ? q.slice(0, i) : ''; }
      let best = null, bl = 99; legs.forEach((g) => { const l = up.indexOf(g.to); if (l >= 0 && (l < bl || (l === bl && g.seq < best.seq))) { best = g; bl = l; } });
      return best;
    };
    let x = near(place), from = buys ? 'buy' : 'stock';
    while (x && !used.includes(x)) {
      used.push(x);
      if (/^027521cf/.test(x.action)) return { from: 'buy', used };
      if (/^2b94cb1a/.test(x.action)) return { from: 'make', used };
      if (!/^(25a40a3f|fdc69d2a)/.test(x.method)) return { from: 'stock', used };
      x = near(x.from); from = x ? 'stock' : 'buy';
    }
    return { from, used };
  }
  const daysOf = (w) => w.used.filter((g) => !/^(027521cf|2b94cb1a)/.test(g.action)).reduce((s, g) => s + g.days, 0);

  async function warehouses(from, product, place) {                          // the other warehouses that may supply this one: what is free there, the route and its days
    const got = await api('GetRowRelationRows', { worksheetId: W.warehouse, rowId: from, controlId: H.from, pageIndex: 1, pageSize: 50, getWorksheet: false }); if (!got || got.resultCode !== 1) throw new Error('not readable');
    const ids = (got.data || []).map((r) => r.rowid); if (!ids.length) return [];
    const [stock, list, routes] = await Promise.all([rows(W.stock, [relIn(Q.product, [product]), isOne(Q.kind, [INTERNAL])], null, MOST), rows(W.warehouse, [isOne('rowid', ids, 2)]), rows(W.route, [isOne(KEY, ids.map((i) => 'warehouse:' + from + ':resupply:' + i), 2), ticked(INUSE)])]);
    const legs = routes.length ? await legsOf(routes.map((r) => r.rowid)) : [];                       // no route: no longer among Resupply From, or archived
    return routes.map((r) => {
      const id = String(r[KEY]).split(':').pop(), w = list.find((q) => q.rowid === id) || {}, at = one(w[H.stock]).name || '';
      return { id, name: w[H.name] || '', at, route: { sid: r.rowid, name: r[ROUTE] || '' }, days: daysOf(way(legs.filter((g) => g.route === r.rowid), place, false)),
        free: r4(stock.filter((q) => { const p = one(q[Q.place]).name || ''; return at && (p === at || p.startsWith(at + '/')); }).reduce((t, q) => t + num(q[Q.free]), 0)) };
    }).sort((x, y) => y.free - x.free);
  }
  async function info(id) {
    const r = await detail(W.rule, id); if (!r[R.name]) throw new Error('not readable');
    const product = one(r[R.product]), place = one(r[R.place]), house = one(r[R.warehouse]), route = one(r[R.route]), vendor = one(r[R.vendor]), today = iso(new Date());
    const x = { id, name: r[R.name], product, place, house, route, vendor, today, unit: r[R.unit] || '', min: num(r[R.min]), max: num(r[R.max]), hand: num(r[R.hand]), forecast: num(r[R.forecast]), computed: num(r[R.computed]), manual: num(r[R.manual]), auto: key(r[R.trigger]) === AUTO,
      deadline: String(r[R.deadline] || '').slice(0, 10), said: r[R.said] || '', at: r[R.at] || '', buys: num(r[R.buys]) > 0, vendors: [], houses: [], lines: [], warn: [], miss: [] };
    x.order = x.manual || x.computed;
    if (!product.sid || !place.sid) return x;
    // the two settings of the company are read from the warehouse, which looks them up: whoever may order for a warehouse need not be able to open Companies
    const settings = () => (house.sid ? detail(W.warehouse, house.sid).then((h) => (h[H.name] ? [{ [C.horizon]: h[H.horizon], [C.days]: h[H.days] }] : [])) : rows(W.company, []));
    const lost = () => 'no', [v, firms] = await Promise.all([detail(W.variant, product.sid).catch(() => ({})), settings().catch(() => [])]);
    const template = one(v[V.template]).sid, base = num(v[V.factor]) || 1, firm = firms[0]; x.base = base; x.uom = v[V.unit] || ''; x.product = { sid: product.sid, name: product.name || v[V.name] || '' };
    const [legs, prices, last, houses, bills] = await Promise.all([route.sid ? legsOf([route.sid]).catch(lost) : [], template ? pricesOf(template, product.sid).catch(lost) : 'no', template ? lastBuys(template).catch(lost) : {}, house.sid ? warehouses(house.sid, product.sid, place.name || '').catch(lost) : [],
      template ? rows(W.bill, [relIn(N.template, [template]), ticked(N.active)]).catch(lost) : 'no']);
    const w = way(legs === 'no' ? [] : legs, place.name || '', x.buys), mine = (prices === 'no' ? [] : prices).filter((s) => !vendor.sid || s.vendor === vendor.sid), sold = w.from === 'buy' ? select(mine, null, today, base) || mine[0] || null : null;
    x.from = route.sid ? w.from : 'none'; x.vendors = prices; x.last = last === 'no' ? {} : last; x.houses = houses;
    const offers = x.buys || !route.sid;                                      // whether the vendors are shown at all
    x.miss = [[!template, 'the product'], [!firm, 'the settings of the company'], [legs === 'no', 'the stock rules'], [template && prices === 'no' && offers, 'the vendor prices'], [last === 'no' && offers, 'the purchase orders'], [houses === 'no', 'the other warehouses'], [template && bills === 'no' && w.from === 'make', 'the Bills of Materials']].filter((m) => m[0]).map((m) => m[1]);
    x.chosen = vendor.sid && mine.length ? (select(mine, x.order > 0 ? x.order : null, today, base) || select(mine, null, today, base) || mine[0]).id : '';
    // the days, from today to the forecasted date
    const horizon = !firm ? null : firm[C.horizon] === '' || firm[C.horizon] === undefined || firm[C.horizon] === null ? 365 : num(firm[C.horizon]), ahead = firm ? num(firm[C.days]) : null, slow = w.used.filter((g) => g.days && !/^(027521cf|2b94cb1a)/.test(g.action));
    let d = today; const L = (text, n) => { d = d && n !== null ? plus(d, n) : ''; x.lines.push({ text, days: n }); }, D = (text) => x.lines.push({ text, date: d });      // null: not readable, then the dates after it stay open
    if (w.from === 'buy' && sold) { L('Days to Purchase', ahead); D('Order Deadline'); L('Vendor Lead Time', sold.days); D('Receipt Date'); }
    if (w.from === 'buy' && !sold) L(prices === 'no' ? 'Vendor Lead Time' : 'No Vendor Found', prices === 'no' ? null : 0);
    if (w.from === 'make') L(bills !== 'no' && !one(r[R.bill]).sid && !bills.some((b) => key(b[N.type]) === MAKE && (!one(b[N.variant]).sid || one(b[N.variant]).sid === product.sid)) ? 'No Bill of Materials Found' : 'Manufacturing Lead Time', 0);
    if (horizon !== 0) L('Time Horizon', horizon);
    slow.slice().reverse().forEach((g) => L('Delay on ' + g.name, g.days));
    x.until = d; x.lead = legs === 'no' || x.lines.some((l) => l.days === null && l.text !== 'Time Horizon') ? null : daysOf(w) + (sold ? sold.days + ahead : 0); x.horizon = horizon;
    // what stops this rule from ordering
    if (!route.sid) x.warn.push('This rule has no route, so nothing can be ordered. Choose a vendor or a warehouse below, or set the Route on the rule.');
    if (x.lines.some((l) => l.text === 'No Vendor Found')) x.warn.push(vendor.sid ? 'This vendor has no price for the product.' : 'The product has no vendor.');
    if (x.lines.some((l) => l.text === 'No Bill of Materials Found')) x.warn.push('The product has no Bill of Materials.');
    return x;
  }

  // what went out in a period: to customers and into production, less what customers sent back
  function span(k, now) {
    const back = { one_week: [0, 7], one_month: [1, 0], three_months: [3, 0], one_year: [12, 0] }[k]; let a, b = now;
    if (back) { a = new Date(now); a.setDate(1); a.setMonth(a.getMonth() - back[0]); a.setDate(Math.min(now.getDate(), new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate())); a.setDate(a.getDate() - back[1]); }
    else { a = new Date(now.getFullYear() - 1, now.getMonth() + { last_year: 0, last_year_2: 1, last_year_3: 2, last_year_quarter: 0 }[k], 1); b = new Date(a.getFullYear(), a.getMonth() + (k === 'last_year_quarter' ? 3 : 1), 1); }
    const t = (d) => iso(d) + ' ' + [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
    return { from: t(a), to: iso(b) + ' 23:59:59', days: Math.max(1, Math.round((b - a) / 864e5)) };
  }
  async function demand(product, base, k, uom) {
    if (mem.demand[k]) return mem.demand[k];
    const s = span(k, new Date()), when = { controlId: M.date, dataType: 16, spliceType: 1, filterType: 31, minValue: s.from, maxValue: s.to }, OUT = isOne(M.dst, [CUSTOMER, WORKSHOP]), BACK = isOne(M.src, [CUSTOMER]);
    const read = (side, more) => rows(W.move, [relIn(M.product, [product]), when, isOne(M.state, COUNTED), side, ...(more || [])], [{ controlId: M.date, datatype: 16, isAsc: false }], MOST), like = { worksheetId: W.move, viewId: '', searchType: 1, status: 1, keyWords: '' };
    const sum = (l) => l.reduce((t, m) => t + (key(m[M.state]) === DONE ? num(m[M.done]) : num(m[M.demand])) * (mem.unit[one(m[M.unit]).sid] || base) / base, 0);
    const total = async (side, states, field) => {                           // the total under a list: one short answer, however many moves there are; empty when there are none
      const r = await api('GetFilterRowsReport', { ...like, appId: APP, filterControls: [relIn(M.product, [product]), when, isOne(M.state, states), side, relIn(M.unit, [unit])], columnRpts: [{ controlId: field, rptType: 3 }] }), t = (Array.isArray(r) ? r : (r && r.data) || [])[0]; return t ? num(t.value) : null; };
    const any = async (side) => { const r = await api('GetFilterRows', { ...like, getType: 7, pageSize: 1, pageIndex: 1, filterControls: [relIn(M.product, [product]), when, isOne(M.state, COUNTED), side, relIn(M.unit, [unit])], sortControls: [] }); return ((r && r.data) || []).length; };
    let sums = [0, 0], out, back, unit = '';
    try {                                                                    // moves in the unit of the product by their total, only those in another unit one by one
      const same = uom ? await rows(W.unit, [isOne(UNIT, [uom], 2)]) : []; if (same.length !== 1) throw new Error('no unit'); unit = same[0].rowid; const other = { ...relIn(M.unit, [unit]), filterType: 25 }, open = COUNTED.slice(1);
      const g = await Promise.all([total(OUT, [DONE], M.done), total(OUT, open, M.demand), total(BACK, [DONE], M.done), total(BACK, open, M.demand), any(OUT), any(BACK), read(OUT, [other]), read(BACK, [other])]);
      if ((g[4] && g[0] === null && g[1] === null) || (g[5] && g[2] === null && g[3] === null)) throw new Error('no total');      // there are moves, but no total is given
      sums = [g[0] + g[1], g[2] + g[3]]; out = g[6]; back = g[7];
    } catch (e) { sums = [0, 0]; [out, back] = await Promise.all([read(OUT), read(BACK)]); }
    await factors([...out, ...back].map((m) => one(m[M.unit]).sid));
    return (mem.demand[k] = { ...s, out: r4(sums[0] + sum(out)), back: r4(sums[1] + sum(back)), read: out.length + back.length, cut: out.cut || back.cut });
  }
  function plan(min, max, dem, percent) {                                    // the numbers under the graph
    const mx = Math.max(min, max), daily = dem ? (dem.out - dem.back) / dem.days * percent / 100 : 0;
    return { min, max: mx, daily, average: min + (mx - min) / 2, every: daily > 0 ? Math.max(1, Math.floor((mx - min || 1) / daily + 1e-9)) : 0 };
  }
  /* engine end */

  const val = (k) => String(((env[k] && formData[env[k]]) || {}).value || ''), self = val('rowid') === 'false' ? '' : val('rowid'), FORM = [W.rule, R.min, R.max];
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('one_month'), [percent, setPercent] = useState('100');
  const [dem, setDem] = useState(null);
  const [typed, setTyped] = useState(null);                                  // Min and Max as they stand in the window above
  const [tab, setTab] = useState(''), [ask, setAsk] = useState(null), [busy, setBusy] = useState(''), [said, setSaid] = useState(null), [canOrder, setCanOrder] = useState(false);
  const box = useRef(null), alive = useRef(true);
  const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }), day = (d) => (d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : ''), wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const load = async () => { const d = await info(self); if (alive.current) setData(d); };
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (!self) { setData('one'); return; }                                   // several rules ticked in a list
    let on = true; load().catch(() => on && setData('no'));
    api('GetWorksheetBtns', { appId: APP, worksheetId: W.rule, viewId: VIEW, rowId: self }).then((r) => on && setCanOrder(((r && r.data) || r || []).some((b) => b.btnId === ORDER && !b.disabled))).catch(() => {});
    return () => { on = false; };
  }, [self]);
  const ready = data && typeof data === 'object';
  useEffect(() => { if (!ready || !data.product.sid || !data.base) return; let on = true; setDem(null); demand(data.product.sid, data.base, period, data.uom).then((d) => on && setDem(d)).catch(() => on && setDem('no')); return () => { on = false; }; }, [ready && data.product.sid, period]);
  useEffect(() => {                                                          // Min and Max are fields of the window: follow what is typed there
    const look = () => { try { const f = window.frameElement.closest('.hap-modal, .mobileModal, .hap-popup') || window.parent.document, get = (id) => { const i = f.querySelector('[id="formItem-' + FORM[0] + '-' + id + '"] input'); return i ? num(i.value) : null; }, a = get(FORM[1]), b = get(FORM[2]);
      setTyped((t) => (t && t.a === a && t.b === b ? t : { a, b })); } catch (e) { /* then the stored numbers are shown */ } };
    look(); const t = setInterval(look, 400); return () => clearInterval(t);
  }, []);
  useEffect(() => {                                                          // use the width that is there, and give the field the height it needs
    try {
      const f = window.frameElement, d = f && f.closest('.hap-modal'), top = window.parent;
      if (d && !env.isMobile && top.innerWidth > 1000) { d.style.maxWidth = 'none'; d.style.width = Math.min(1180, top.innerWidth - 80) + 'px'; }
      if (f && box.current) { const h = Math.max(260, box.current.scrollHeight + 20) + 'px'; for (let e = f, i = 0; e && i < 3 && !String(e.className).includes('customFormItem'); e = e.parentElement, i++) e.style.height = h; }
    } catch (e) { /* it also fits without it */ }
  });

  const put = (controlId, type, value) => ({ controlId, type, value }), link = (controlId, sid) => put(controlId, 29, JSON.stringify([{ sid }]));
  // After a choice the record page or the list behind the window still shows the old values: its own refresh button is pressed when the window is closed.
  // Not before: a refresh that brings or takes away a button closes the window. The watcher belongs to the page, because this frame is gone by then. HAP disables that button while the form has unsaved input.
  const watched = useRef(false);
  const behind = () => {
    if (watched.current) return; watched.current = true;
    try {
      new window.parent.Function('f', "var m = f.closest('.hap-modal') || f, t = setInterval(function () { if (m.isConnected) return; clearInterval(t); var b = [].slice.call(document.querySelectorAll('.recordInfoCon .refreshBtn')).pop() || document.querySelector('.batchOperateCon .refreshBtn'); if (b) b.click(); }, 300);")(window.frameElement);
    } catch (e) { /* then they show when the page is opened again */ }
  };
  async function change(what, set, text) {                                   // writes the choice on the rule, then waits until its numbers are worked out again
    setBusy(what); setSaid(null); setAsk(null);
    try {
      const r = await api('UpdateWorksheetRow', { appId: APP, worksheetId: W.rule, viewId: VIEW, rowId: self, getType: 1, newOldControl: set });
      if (!r || r.resultCode !== 1) throw new Error('refused');
      behind(); await renew(data.at); if (alive.current) setSaid({ ok: true, text });
    } catch (e) { if (alive.current) setSaid({ ok: false, text: 'Not saved. You may not have the right to change this rule.' }); }
    if (alive.current) setBusy('');
  }
  async function renew(before) {                                              // the numbers of a rule are worked out again some seconds after every change
    for (let i = 0; i < 20 && alive.current; i++) { await wait(1000); const r = await detail(W.rule, self).catch(() => ({})); if ((r[R.at] || '') !== before) break; }
    await load().catch(() => {});
  }
  async function setVendor(s) {
    const set = [link(R.vendor, s.vendor)]; let text = 'The vendor is now ' + s.name + '.';
    if (!data.buys) { const r = await rows(W.route, [isOne(KEY, ['buy'], 2)]).catch(() => []); if (r.length) { set.push(link(R.route, r[0].rowid)); text += ' The route is now ' + r[0][ROUTE] + '.'; } }
    const least = r4(s.min * (s.fac || data.base) / data.base);
    if (!data.auto && data.order < least) { set.push(put(R.manual, 6, String(least))); text += ' To Order is now ' + fmt(least) + ' ' + data.unit + ', the smallest quantity of this price.'; }
    return change(s.id, set, text);
  }
  const setHouse = (h, qty) => change(h.id, [link(R.route, h.route.sid), ...(qty ? [put(R.manual, 6, String(qty))] : [])], 'The goods now come from ' + h.name + ', by the route ' + h.route.name + '.' + (qty ? ' To Order is now ' + fmt(qty) + ' ' + data.unit + '.' : ''));
  async function order() {                                                   // presses the button Order of the rule and waits for what it says
    setBusy('order'); setSaid(null); let text = '', r = {};
    try {
      const top = window.parent, g = (top.md && top.md.global && top.md.global.Config) || {}, was = (await detail(W.rule, self))[R.said] || '';
      // HAP says the result in a message on the page and reloads the record when the order is done; the window closes with it when the button Order goes away
      if (!(await top.mdyAPI('Process', 'startProcess', { appId: W.rule, triggerId: ORDER, sources: [self], pushUniqueId: g.pushUniqueId || '' }, { ajaxOptions: { url: g.WorkFlowUrl + '/process/startProcess', type: 'POST' } }))) throw new Error('not started');
      behind();
      for (let i = 0, ran = false; i < 60 && alive.current && !text; i++) {  // "Refreshed" and "Draft" are written on the way; the last text comes when the mark of the run is gone
        await wait(1000); r = await detail(W.rule, self).catch(() => r); const t = r[R.said] || '', end = !/^(Refreshed|Draft )/.test(t);
        if (end && t && t !== was) text = t; else if (r[R.run]) ran = true; else if (ran) text = end && t ? t : 'Ordered.';
      }
    } catch (e) { if (alive.current) { setSaid({ ok: false, text: 'The order did not start. Press Order again, or order from the rule itself.' }); setBusy(''); } return; }
    if (!alive.current) return;
    const kind = /^Buy: the/.test(text) ? 'po' : /^Manufacture: order/.test(text) ? 'mo' : /^Supply transfer/.test(text) ? 'transfer' : '', doc = kind ? one(r[R[kind]]) : {};
    setSaid({ ok: !text || !!kind || text === 'Ordered.', text: text || 'The order is on its way. Look at the rule again in a moment.', doc: doc.sid ? { name: doc.name, link: '/app/' + APP + '/' + DOC[kind] + '/row/' + doc.sid } : null });
    await renew(r[R.at] || ''); if (alive.current) setBusy('');
  }

  const knob = 'px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 cursor-pointer inline-flex items-center gap-1 disabled:opacity-50 disabled:cursor-default', act = 'text-blue-600 hover:underline cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap disabled:opacity-50 disabled:cursor-default', head = 'py-1 pr-3 font-medium', phone = env.isMobile;
  if (!ready) return <div ref={box} className="text-sm text-gray-500 py-6">{data === null ? 'Reading the rule …' : data === 'one' ? 'Choose one reordering rule to see its information. Min and Max typed here are set on all rules that are ticked.' : 'The rule cannot be read. You may not have the right to see it.'}</div>;

  const x = data, min = typed && typed.a !== null ? typed.a : x.min, max = typed && typed.b !== null ? typed.b : x.max, fresh = min !== x.min || max !== x.max, p = plan(min, max, dem && dem !== 'no' ? dem : null, num(percent)), u = ' ' + x.unit;
  const tabs = [x.from !== 'none' && !x.buys ? null : ['vendors', 'Vendors'], Array.isArray(x.houses) && x.houses.length ? ['houses', 'Warehouses'] : null].filter(Boolean), now = tabs.some((t) => t[0] === tab) ? tab : (tabs[0] || [''])[0];
  const small = (s) => s.min * (s.fac || x.base) / x.base > x.order + 1e-9;
  const Graph = () => {
    const X = [46, 206, 366, 526], hi = 34, lo = p.max === p.min ? 34 : 118, none = !p.every, T = (props) => <text fontSize="12" fill="#666666" {...props} />;
    return <svg viewBox="0 0 540 160" className="w-full" style={{ maxWidth: 560 }} role="img" aria-label={'Stock between Max ' + fmt(p.max) + ' and Min ' + fmt(p.min)}>
      <line x1="46" x2="526" y1="136" y2="136" stroke="#d9d9d9" /><line x1="46" x2="46" y1="20" y2="136" stroke="#d9d9d9" />
      <line x1="46" x2="526" y1={hi} y2={hi} stroke="#666666" strokeWidth="1.5" strokeDasharray="6 4" /><T x="526" y={hi - 8} textAnchor="end">{(p.max === p.min ? 'Min = Max ' : 'Max ') + fmt(p.max)}</T>
      {p.max !== p.min && <g><line x1="46" x2="526" y1={lo} y2={lo} stroke="#666666" strokeWidth="1.5" strokeDasharray="6 4" /><T x="52" y={lo - 8}>{'Min ' + fmt(p.min)}</T></g>}
      {!none && <g fill="none" stroke="#257de0" strokeWidth="2" strokeLinejoin="round"><polyline points={[X[0] + ',' + hi, X[1] + ',' + lo, X[1] + ',' + hi, X[2] + ',' + lo, X[2] + ',' + hi].join(' ')} /><line x1={X[2]} y1={hi} x2={X[3]} y2={lo} strokeDasharray="6 6" /></g>}
      {!none && [1, 2, 3].map((i) => <T key={i} x={X[i]} y="152" textAnchor={i === 3 ? 'end' : 'middle'}>{'In ' + fmt(i * p.every) + ' day(s)'}</T>)}
    </svg>;
  };
  const facts = [['Daily Demand', dem === null ? '…' : dem === 'no' ? 'cannot be read' : (p.daily > 0 && p.daily < 0.005 ? 'less than 0.01' : fmt(p.daily)) + u + '/day'], ['Average Stock', fmt(p.average) + u], ['Ordering Frequency', p.max === p.min ? 'On demand' : p.every ? 'every ' + fmt(p.every) + ' day(s)' : dem === 'no' ? 'cannot be read' : dem ? 'no demand in this period' : '…'], ['Lead Time', x.lead === null ? 'cannot be read' : fmt(x.lead) + ' day(s)']];
  const vendorAct = (s) => (s.id === x.chosen ? <span className="text-gray-400">In use</span> : <button type="button" disabled={!!busy} className={act} onClick={() => setVendor(s)}>{busy === s.id ? 'Saving …' : 'Set as Supplier'}</button>);
  const houseAct = (h) => (h.route.sid === x.route.sid ? <span className="text-gray-400">In use</span> : <button type="button" disabled={!!busy} className={act} onClick={() => (h.free < x.order - 1e-9 ? setAsk(h) : setHouse(h))}>{busy === h.id ? 'Saving …' : 'Select Route'}</button>);
  const priceOf = (s) => (s.currency ? s.currency + ' ' : '') + s.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + (s.disc ? ' (-' + fmt(s.disc) + '%)' : ''), datesOf = (s) => (s.start || s.end ? 'Valid ' + (s.start ? 'from ' + day(s.start) + ' ' : '') + (s.end ? 'until ' + day(s.end) : '') : '');
  const VC = ['Vendor', 'Quantity', 'Unit', 'Price', 'Delivery Time', 'Last Purchase'], HC = ['Warehouse', 'Warehouse Location', 'Available Quantity', 'Unit', 'Route', 'Lead Time'];
  const table = (cols, body) => <table className="w-full border-collapse"><thead><tr className="text-left text-gray-500 border-b border-gray-300">{cols.map((h) => <th key={h} className={head}>{h}</th>)}<th /></tr></thead><tbody>{body}</tbody></table>;

  return (
    <div ref={box} className="text-sm text-gray-800">
      <div className="flex items-center gap-x-4 gap-y-1 flex-wrap mb-2">
        <span className="font-medium">{x.product.name}</span><span className="text-gray-500">{x.place.name}</span>{x.route.name && <span className="text-gray-500">Route: {x.route.name}</span>}
        <span className="flex-1" />
        <span>On Hand <b>{fmt(x.hand)}</b></span><span>Forecast <b>{fmt(x.forecast)}</b></span><span>To Order <b>{fmt(x.order)}</b>{u}</span>
        {canOrder && x.order > 0 && x.from !== 'none' && !fresh && <button type="button" disabled={!!busy} className={knob} onClick={order}>{busy === 'order' ? 'Ordering …' : 'Order'}</button>}
      </div>
      <div className="rounded px-3 py-2 mb-3" style={{ background: '#e8f3ff' }}>When the stock level at the forecasted date is below the minimum ({fmt(min)}{u}), a replenishment must be done to reach the maximum level of stock ({fmt(p.max)}{u}).{fresh && ' Press ' + (phone ? 'Confirm' : 'OK') + ' to save the new Min and Max.'}</div>
      {x.warn.map((t) => <div key={t} className="rounded px-3 py-2 mb-3 flex items-center gap-2" style={{ background: '#fff4e5' }}><LucideIcon name="TriangleAlert" size="16" color="#d46b08" />{t}</div>)}
      {x.miss.length > 0 && <div className="rounded px-3 py-2 mb-3" style={{ background: '#fff4e5' }}>Some information is missing, because you may not have the right to see: {x.miss.join(', ')}.</div>}
      {said && <div className="rounded px-3 py-2 mb-3" style={{ background: said.ok ? '#e9f7ef' : '#fdecec' }}>{said.text}{said.doc && <button type="button" className={act + ' ml-2'} onClick={() => window.parent.open(said.doc.link, '_blank')}>{said.doc.name}</button>}{said.ok && env.isMobile && <div className="text-xs text-gray-500 mt-1">Press Confirm to see it on the rule.</div>}</div>}
      <div className={phone ? '' : 'flex gap-10'}>
        <div className="flex-1 min-w-0 mb-4">
          <div className="text-base font-medium border-b border-gray-200 pb-1 mb-1">Forecasted Date</div>
          <table className="w-full border-collapse"><tbody>
            <tr style={{ background: '#f3f4f6' }}><td className="py-1 px-2">Today</td><td className="py-1 px-2 text-right whitespace-nowrap">{day(x.today)}</td></tr>
            {x.lines.map((l, i) => <tr key={i} style={'date' in l ? { background: '#f3f4f6' } : {}}><td className="py-1 px-2" style={/^No /.test(l.text) ? { color: '#dc3c3d' } : {}}>{l.text}</td><td className="py-1 px-2 text-right whitespace-nowrap">{'date' in l ? day(l.date) || '…' : l.days === null ? 'cannot be read' : '+ ' + fmt(l.days) + ' day(s)'}</td></tr>)}
            <tr style={{ background: '#e8f3ff' }}><td className="py-1 px-2 font-medium">Forecasted Date</td><td className="py-1 px-2 text-right font-medium whitespace-nowrap">{x.until ? '= ' + day(x.until) : 'cannot be worked out'}</td></tr>
          </tbody></table>
          <div className="text-xs text-gray-500 mt-1">{x.deadline && x.order > 0 ? 'Order by ' + day(x.deadline) + ' to stay above Min. ' : ''}{x.at ? 'Numbers worked out ' + day(String(x.at)) + ' ' + String(x.at).slice(11, 16) + '.' : ''}</div>
        </div>
        <div className="flex-1 min-w-0 mb-4">
          <div className="text-base font-medium border-b border-gray-200 pb-1 mb-2">Min - Max</div>
          <div className="flex items-center gap-2 mb-1"><span className="whitespace-nowrap">Based on</span>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="border border-gray-300 rounded px-2 py-1 bg-white min-w-0" style={phone ? { flex: 1 } : {}}>{PERIODS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            <span>x</span><input value={percent} inputMode="numeric" onChange={(e) => setPercent(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} className="border border-gray-300 rounded px-2 py-1 w-16 text-right" aria-label="Percent" /><span>%</span></div>
          <Graph />
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-1">{facts.map(([k, v]) => <div key={k}><span className="text-gray-500">{k}: </span>{v}</div>)}</div>
          {dem && dem.cut && <div className="text-xs text-gray-500 mt-1">Only the newest {MOST.toLocaleString('en-US')} operations of the period are counted.</div>}
        </div>
      </div>
      {tabs.length > 0 && <div className="flex gap-6 border-b border-gray-200 mb-2">{tabs.map(([k, t]) => <button key={k} type="button" onClick={() => setTab(k)} className="bg-transparent border-0 px-0 py-2 cursor-pointer" style={now === k ? { boxShadow: 'inset 0 -2px 0 #1677ff', color: '#1677ff', fontWeight: 500 } : {}}>{t}</button>)}</div>}
      {ask && <div className="rounded px-3 py-2 mb-2" style={{ background: '#fff4e5' }}><div className="font-medium mb-1">Quantity available too low</div><div className="mb-2">{ask.name} can only provide {fmt(ask.free)}{u}, while the quantity to order is {fmt(x.order)}{u}.</div>
        <div className="flex gap-2 flex-wrap">{ask.free > 0 && !x.auto && <button type="button" className={knob} onClick={() => setHouse(ask, ask.free)}>Order {fmt(ask.free)}</button>}<button type="button" className={knob} onClick={() => setHouse(ask)}>Order {fmt(x.order)}</button><button type="button" className={knob} onClick={() => setAsk(null)}>Cancel</button></div></div>}
      {now === 'vendors' && (x.vendors === 'no' ? <div className="text-gray-500 py-2">The vendor prices cannot be read.</div> : !x.vendors.length ? <div className="text-gray-500 py-2">No vendor price for this product.</div> : phone ? x.vendors.map((s) => (
        <div key={s.id} className="border-b border-gray-200 py-2"><div className="flex justify-between gap-2"><span style={s.id === x.chosen ? { fontWeight: 600 } : {}}>{s.name}</span><span className="whitespace-nowrap">{priceOf(s)}</span></div>
          <div className="text-xs text-gray-500">From <span style={small(s) ? { color: '#dc3c3d' } : {}}>{fmt(s.min)}</span> {s.unit || x.unit} · {fmt(s.days)} day(s){x.last[s.vendor] ? ' · last purchase ' + day(x.last[s.vendor]) : ''}{datesOf(s) ? ' · ' + datesOf(s) : ''}</div><div className="mt-1">{vendorAct(s)}</div></div>))
        : table(VC, x.vendors.map((s) => (<tr key={s.id} className="border-b border-gray-100 align-top" style={s.id === x.chosen ? { fontWeight: 600 } : {}}><td className="py-1.5 pr-3">{s.name}{(s.variantName || datesOf(s)) && <div className="text-xs text-gray-500 font-normal">{[s.variantName, datesOf(s)].filter(Boolean).join(' · ')}</div>}</td>
          <td className="py-1.5 pr-3" style={small(s) ? { color: '#dc3c3d' } : {}}>{fmt(s.min)}</td><td className="py-1.5 pr-3">{s.unit || x.unit}</td><td className="py-1.5 pr-3 whitespace-nowrap">{priceOf(s)}</td><td className="py-1.5 pr-3 whitespace-nowrap">{fmt(s.days)} day(s)</td><td className="py-1.5 pr-3 whitespace-nowrap">{day(x.last[s.vendor])}</td><td className="py-1.5 text-right font-normal">{vendorAct(s)}</td></tr>))))}
      {now === 'houses' && (phone ? x.houses.map((h) => (
        <div key={h.id} className="border-b border-gray-200 py-2"><div className="flex justify-between gap-2"><span>{h.name}</span><span className="whitespace-nowrap" style={h.free < x.order - 1e-9 ? { color: '#dc3c3d' } : {}}>{fmt(h.free)}{u}</span></div><div className="text-xs text-gray-500">{h.at} · {h.route.name} · {fmt(h.days)} day(s)</div><div className="mt-1">{houseAct(h)}</div></div>))
        : table(HC, x.houses.map((h) => (<tr key={h.id} className="border-b border-gray-100 align-top"><td className="py-1.5 pr-3">{h.name}</td><td className="py-1.5 pr-3">{h.at}</td><td className="py-1.5 pr-3" style={h.free < x.order - 1e-9 ? { color: '#dc3c3d' } : {}}>{fmt(h.free)}</td><td className="py-1.5 pr-3">{x.unit}</td><td className="py-1.5 pr-3">{h.route.name}</td><td className="py-1.5 pr-3 whitespace-nowrap">{fmt(h.days)} day(s)</td><td className="py-1.5 text-right">{houseAct(h)}</td></tr>))))}
    </div>
  );
}
