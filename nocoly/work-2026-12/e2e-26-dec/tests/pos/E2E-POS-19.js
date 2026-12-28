// ═══ part 1
S.names = S.names || {inside: T.name('10% inside'), scarf: T.name('scarf'), umbrella: T.name('umbrella')};
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), M = S.names, N = {...P.names, ...B.names}, num = v => Number(String(v || 0).replace(/[^\d.-]/g, ''));
const TF = ['Tax Name', 'Tax Type', 'Tax Computation', 'Amount', 'Tax Account', 'Refund Tax Account', 'Included in Price', 'Malaysian Tax Type', 'Tax Group', 'Tax Scope', 'Country', 'Active'];
await T.step(1, async c => {
  const g = (await api.find('Taxes', '10% G', TF, {pageSize: 50})).find(x => x['Tax Name'] === '10% G' && x['Tax Type'] === 'Sales'); if (!g) throw new Error('The sales tax 10% G is not there'); const acc = g['Tax Account'].replace(/^(\d+) .*/, '$1'), copy = x => TF.map(f => `${f}=${x[f]}`).join(' ; '); S.g = S.g || copy(g); c.saw('10% G: ' + copy(g));
  if (!S.tax) { await Till.fresh('Taxes', 'Taxes'); await ems.fill({'Tax Name': M.inside, 'Tax Type': 'Sales', 'Tax Computation': 'Percentage', 'Amount': 10}); await ems.fill({'Included in Price': 'Tax Included', 'Tax Group': 'SST 10%', 'Malaysian Tax Type': 'Sales Tax', 'Tax Scope': 'Goods', 'Country': 'Malaysia'}); await ems.fill({'Tax Account': g['Tax Account'], 'Refund Tax Account': g['Refund Tax Account']}); const r = await ems.submit(); c.saved('tax', r); S.tax = r.rowId; }
  await c.until('Taxes', T.need('tax'), {'Tax Name': M.inside, 'Tax Type': 'Sales', 'Tax Computation': 'Percentage', 'Amount': 10, 'Included in Price': 'Tax Included', 'Tax Group': 'SST 10%', 'Malaysian Tax Type': 'Sales Tax', 'Tax Scope': 'Goods', 'Country': 'Malaysia', 'Active': 'on', 'Tax Account': new RegExp('^' + acc), 'Refund Tax Account': new RegExp('^' + acc)}, 40); await ems.open('Taxes', S.tax); await c.form({'Included in Price': 'Tax Included', 'Amount': 10});
  c.eq('10% G is not changed', copy(await api.get('Taxes', g._rowid, TF)), S.g);
}, {limit: 240});
await T.step(2, async c => {
  for (const [k, price, cost] of [['scarf', 55, 20], ['umbrella', 19.9, 8]]) {
    if (!S[k]) { const r = await Till.make('Products', {'Name': M[k], 'Sales Price': price, 'Cost': cost, 'Sales Taxes': M.inside, 'Available in POS': 'on', 'Point of Sale Category': N.gifts}, 'Products'); c.saved(k, r); S[k] = r.rowId; }
    await c.rec('Products', T.need(k), {'Name': M[k], 'Product Type': 'Goods', 'Track Inventory': 'on', 'Available in POS': 'on', 'Sales Price': price, 'Cost': cost, 'Sales Taxes': M.inside, 'Point of Sale Category': N.gifts}); const l = await c.lines('Products', S[k], 'Variants', [{'Product': M[k]}], {secs: 60}); if (l[0]) S['v_' + k] = l[0]._rowid;
    if (!S['st_' + k]) { const r = await Till.make('Stock', {'Product': M[k], 'Location': 'WH/Stock'}, 'Stock'); c.saved(`stock line of ${k}`, r); S['st_' + k] = r.rowId; } if (num((await api.get('Stock', T.need('st_' + k), ['On Hand']))['On Hand']) !== 10) c.eq(`count of ${k}`, await Till.count(S['st_' + k], 10), ''); await c.until('Stock', S['st_' + k], {'On Hand': 10}, 90); await c.until('Product Variants', T.need('v_' + k), {'On Hand': 10}, 90);
  }
}, {limit: 420});

// ═══ part 2
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), M = S.names, N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | ');
// the sums on the screen as "untaxed | tax name amount … | total"
const sums = async () => { const s = await Till.sums(), t = Object.keys(s).find(k => /^(Total|Refund)$/.test(k)), u = Object.keys(s).find(k => /^(Untaxed|Subtotal)/.test(k)); return `${two(s[u])} | ${Object.keys(s).filter(k => k !== t && k !== u).sort().map(k => `${k} ${two(s[k])}`).join(' | ')} | ${two(s[t])}`; };
const paid = async (c, key, method, typed, asked) => { await Till.toPayment(); let d = await Till.method(method); c.eq('to pay', (d.pays[0] || {}).amount, asked); if (typed) { await Till.keys(typed); d = await Till.due(); } const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S[key] = r.order; S['slip' + key] = r.receipt; await Till.next(); return {...r, due: d}; };
if (!S.session) { const x = await (Till.free || Till.shut)(B.shop); if (x) log('at the start:', x); }
await T.step(3, async c => {
  if (!S.session) { S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.has('the till says', r.said, 'The session is open.'); c.eq('opened with what the last closing left', r.counted, S.left); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; }
  if (!S.s1) { await ready(); const t = await Till.tiles(), of = n => (t.find(x => x.name === n) || {}).price; c.eq('tile of the scarf', of(M.scarf), 'RM 55.00'); c.eq('tile of the umbrella', of(M.umbrella), 'RM 19.90'); await Till.tap(M.scarf); c.eq('line', await show(), `1 ${M.scarf} 55.00`); c.eq('untaxed, tax, total', await sums(), `50.00 | ${M.inside} 5.00 | 55.00`); await paid(c, 's1', N.card, '', 55); }
  c.has('receipt: total', S.slips1, 'RM 55.00'); c.has('receipt: the tax by its name', S.slips1, `${M.inside} · 5.00`); c.has('receipt: base', S.slips1, 'Base 50.00');
}, {limit: 600});
await T.step(4, async c => {
  if (!S.s2) { await ready(); await Till.tap(M.umbrella, 3); c.eq('line', await show(), `3 ${M.umbrella} 59.70`); c.eq('untaxed, tax, total', await sums(), `54.27 | ${M.inside} 5.43 | 59.70`); const r = await paid(c, 's2', N.cash, '100', 59.7); c.eq('Rounding', r.due.rounding, 0); c.eq('with 100 typed', `${r.due.state} ${two(r.due.amount)}`, 'Change 40.30'); c.eq('change on the receipt screen', r.change, 40.3); }
  c.has('receipt: total', S.slips2, 'RM 59.70'); c.has('receipt: tax', S.slips2, `${M.inside} · 5.43`);
}, {limit: 200});
await T.step(5, async c => {
  if (!S.s3) { await ready(); await Till.tap(M.scarf); await Till.disc(M.scarf, 10); await Till.tap(N.tea); const l = await Till.lines(); c.eq('scarf: with the tax in it', (l.find(x => x.name === M.scarf) || {}).amount, 49.5); c.saw('lines: ' + await show()); c.eq('untaxed, taxes, total', await sums(), `49.20 | ${['10% G 0.42', `${M.inside} 4.50`].sort().join(' | ')} | 54.12`); const r = await paid(c, 's3', N.cash, '', 54.1); c.eq('Rounding', r.due.rounding, -0.02); }
  c.has('receipt: total', S.slips3, 'RM 54.10'); for (const w of [`${M.inside} · 4.50`, '10% G · 0.42', 'Rounding · -0.02']) c.has('receipt', S.slips3, w);
  // whoever reads the receipt adds its lines up: all without tax they come to the subtotal, all with tax to the total before rounding (in Odoo the shop chooses one of the two: Tax Display)
  const at = n => num((S.slips3.match(new RegExp(L.esc(n) + ' · (-?[\\d,.]+)')) || [])[1]), add = r2(at(M.scarf) + at(N.tea)); c.ok('receipt: the lines add up to the subtotal 49.20 or to the total 54.12', [49.2, 54.12].includes(add), `${two(at(M.scarf))} + ${two(at(N.tea))} = ${two(add)}`);
}, {limit: 200});
await T.step(6, async c => {
  S.s3Id = S.s3Id || await Till.order(T.need('s3')); await c.until('POS Orders', S.s3Id, {'Status': 'Paid', 'Untaxed Amount': 49.2, 'Taxes': 4.92, 'Total': 54.12, 'Rounding': -0.02, 'Amount Paid': 54.1, 'Balance Due': 0}, 60);
  const l = await c.lines('POS Orders', S.s3Id, 'POS Order Lines', [{'Product': M.scarf, 'Unit Price': 55, 'Discount (%)': 10, 'Total (Tax Incl.)': 49.5}, {'Product': N.tea, 'Unit Price': 4.2, 'Total (Tax Incl.)': 4.62}], {secs: 30});
  // the tables leave some worked-out columns empty: the lines themselves
  for (const [n, v] of [[M.scarf, {'Subtotal (Tax Excl.)': 45, 'Tax Amount': 4.5, 'Taxes': M.inside, 'Tax rate in the price (%)': 10}], [N.tea, {'Subtotal (Tax Excl.)': 4.2, 'Tax Amount': 0.42, 'Taxes': '10% G', 'Tax rate in the price (%)': 0}]]) { const x = l.find(y => y.Product === n); if (x) await c.rec('POS Order Lines', x._rowid, v); }
  await ems.open('POS Orders', S.s3Id); await c.form({'Untaxed Amount': 49.2, 'Taxes': 4.92, 'Total': 54.12});
}, {limit: 150});

// ═══ part 3
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), M = S.names, N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), zero = v => num(v) === 0, r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')), idOf = async k => S[k + 'Id'] || (S[k + 'Id'] = await Till.order(T.need(k))); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | ');
const sums = async () => { const s = await Till.sums(), t = Object.keys(s).find(k => /^(Total|Refund)$/.test(k)), u = Object.keys(s).find(k => /^(Untaxed|Subtotal)/.test(k)); return `${two(s[u])} | ${Object.keys(s).filter(k => k !== t && k !== u).sort().map(k => `${k} ${two(s[k])}`).join(' | ')} | ${two(s[t])}`; };
const settled = async (id, side) => { const all = await api.find('Journal Items', '', ['Journal Entry', 'Account', 'Debit', 'Credit', 'Matching #'], {where: {'Partner': B.walkin}, pageSize: 300}), own = (await api.related('Invoices', id, 'Items', ['Account'])).find(x => /Receivable/.test(x.Account)), nr = own && (await api.get('Journal Items', own._rowid, ['Matching #']))['Matching #']; return all.filter(x => nr && x['Matching #'] === nr && num(x[side]) && x._rowid !== own._rowid).map(x => two(num(x[side]))).sort().join(' and '); };
// the tax lines of an entry, by the tax they come from
const taxOf = async (id, side) => { const o = []; for (const x of (await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'])).filter(y => num(y[side]) && /^4702|Tax|SST/.test(y.Account))) { const d = await api.get('Journal Items', x._rowid, ['Originator Tax', side]); o.push(`${d['Originator Tax']} ${two(num(d[side]))}`); } return o.sort().join(' and '); };
await T.step(7, async c => {
  if (!S.s4) { await ready(); c.eq('customer', await Till.customer(N.member), N.member); c.eq('price list', await Till.priceList(), new RegExp(L.esc(N.members))); await Till.tap(M.scarf); c.eq('line', await show(), `1 ${M.scarf} 44.00`); c.eq('untaxed, tax, total', await sums(), `40.00 | ${M.inside} 4.00 | 44.00`); await Till.toPayment(); const d = await Till.method(N.card); c.eq('to pay by card', (d.pays[0] || {}).amount, 44); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.s4 = r.order; S.slips4 = r.receipt; await Till.next(); }
  await c.until('POS Orders', await idOf('s4'), {'Status': 'Paid', 'Customer': N.member, 'Untaxed Amount': 40, 'Taxes': 4, 'Total': 44}, 60); c.has('receipt', S.slips4, 'RM 44.00');
}, {limit: 200});
await T.step(8, async c => {
  if (!S.s5) { await c.until('Product Variants', T.need('v_umbrella'), {'On Hand': 7}, 90); await ready(); await Till.refund(T.need('s2')); c.eq('goods of the sale', await show(), `-3 ${M.umbrella} -59.70`); await Till.qty(M.umbrella, 1); c.eq('left on the refund', await show(), `-1 ${M.umbrella} -19.90`); const s = await sums(); c.saw('the sums read: ' + s); c.eq('untaxed, tax, total', s.replace(/-/g, ''), `18.09 | ${M.inside} 1.81 | 19.90`); await Till.toRefund(); const d = await Till.method(N.cash); c.eq('to pay out', Math.abs((d.pays[0] || {}).amount), 19.9); const r = await Till.validateRefund(); c.ok('refund saved', r.ok, r.error || r.said); S.s5 = r.order; S.slips5 = r.receipt; await Till.next(); }
  await c.until('POS Orders', await idOf('s5'), {'Status': 'Paid', 'Untaxed Amount': -18.09, 'Taxes': -1.81, 'Total': -19.9, 'Refund Of': new RegExp(S.s2 + '$')}, 60); await c.until('Product Variants', S.v_umbrella, {'On Hand': 8}, 120); await c.until('POS Orders', await idOf('s2'), {'Refundable Qty': 2}, 60);
}, {limit: 300});
await T.step(9, async c => {
  if (!/Closed/.test((await api.get('Sessions', T.need('sessionId'), ['Status'])).Status)) {
    await Till.open(B.till); const r = await Till.closeSession({cash: r2(S.left + 93.9), counts: {[N.card]: 99}}), p = r.before.pairs; c.eq('orders in the window', r.before.orders, 5); c.eq('Expected in the drawer', p['Expected in the drawer'], r2(S.left + 93.9)); c.eq('card expected', (r.before.counts.find(x => x.name === N.card) || {}).expected, 99); c.eq('question about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${S.session} is closed.`); await Till.closeWindow(); }
  await c.until('Sessions', S.sessionId, {'Status': 'Closed & Posted', 'Orders Count': 5, 'Total Sales': 192.92, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 180); for (const k of ['s1', 's2', 's3', 's4', 's5']) await c.until('POS Orders', await idOf(k), {'Status': 'Posted'}, 60);
}, {limit: 400});
await T.step(10, async c => {
  const l = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Type': 'Customer Invoice', 'Status': 'Posted', 'Total': 212.8}, {'Type': 'Customer Credit Note', 'Status': 'Posted', 'Total': 19.9}], {exact: false, secs: 90}), e = (l.find(x => x.Type === 'Customer Invoice') || {})._rowid, n = (l.find(x => x.Type === 'Customer Credit Note') || {})._rowid; c.saw(l.map(x => `${x.Type} ${x.Total}`).join(' ; '));
  // the rounding is a line of its own and counts in Untaxed Amount, as in Odoo (seen in E2E-POS-04): 189.27 + 4.20 - 0.02
  if (e) { await c.until('Invoices', e, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 193.45, 'Tax': 19.35, 'Total': 212.8, 'Payment Status': 'Paid', 'Amount Due': 0}, 120); await c.lines('Invoices', e, 'Lines', [{'Taxes': M.inside, 'Subtotal': 189.27}, {'Taxes': '10% G', 'Subtotal': 4.2}, {'Label': 'Nearest 0.05', 'Subtotal': -0.02}], {secs: 20}); c.eq('tax in the books', await taxOf(e, 'Credit'), [`${M.inside} 18.93`, '10% G 0.42'].sort().join(' and ')); c.eq('the invoice is settled with', await settled(e, 'Credit'), '113.80 and 99.00'); }
  if (n) { await c.until('Invoices', n, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 18.09, 'Tax': 1.81, 'Total': 19.9, 'Payment Status': 'Paid', 'Amount Due': 0}, 90); await c.lines('Invoices', n, 'Lines', [{'Taxes': M.inside, 'Subtotal': 18.09}], {secs: 20}); c.eq('tax in the books', await taxOf(n, 'Debit'), `${M.inside} 1.81`); c.eq('the credit note is settled with', await settled(n, 'Debit'), '19.90'); }
}, {limit: 300});
await T.step(11, async c => {
  for (const k of ['scarf', 'umbrella']) if ((await api.get('Products', T.need(k), ['Available in POS']))['Available in POS'] === 'on') { const r = await ems.edit('Products', S[k], {'Available in POS': 'off'}); c.saved(`${k} off the till`, r); } if ((await api.get('Taxes', T.need('tax'), ['Active'])).Active === 'on') { const r = await ems.edit('Taxes', S.tax, {'Active': 'off'}); c.saved('Active taken off the tax', r); }
  for (const k of ['scarf', 'umbrella']) await c.until('Products', S[k], {'Available in POS': 'off'}, 30); await c.until('Taxes', S.tax, {'Active': 'off'}, 30); await sleep(4000); await Till.open(B.till); await Till.reload(); const t = (await Till.tiles()).map(x => x.name); c.ok('the articles are gone from the till', t.length > 3 && !t.includes(M.scarf) && !t.includes(M.umbrella), `${t.length} tiles`); c.ok('the others are still there', t.includes(N.tea) && t.includes(N.mug), t.slice(0, 12).join(' | '));
  await sleep(5000); await c.rec('POS Orders', await idOf('s1'), {'Untaxed Amount': 50, 'Taxes': 5, 'Total': 55, 'Status': 'Posted'}); await c.rec('POS Orders', await idOf('s3'), {'Untaxed Amount': 49.2, 'Taxes': 4.92, 'Total': 54.12}); const l = await c.lines('POS Orders', S.s1Id, 'POS Order Lines', [{'Product': M.scarf, 'Unit Price': 55, 'Total (Tax Incl.)': 55}], {secs: 20}); if (l[0]) await c.rec('POS Order Lines', l[0]._rowid, {'Taxes': M.inside, 'Tax Amount': 5, 'Subtotal (Tax Excl.)': 50});
}, {limit: 240});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
