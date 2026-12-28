// The app's own sales report: the script behind the field "Report" of Sales Details and "Daily Sales Report" of Sessions, copied as it is, so that this
// page and the app add up alike. Change it there first (nocoly/build/till, details.js), then here. Added: the time, the shop's id and the
// session's name of an order, for the hours and the sessions of the page.
import { R, lineSums, taxParts, taxTotals } from '../register/till/sums.js';
import { filled, ids, keys, num, one, rel } from '../register/till/basics.js';
import { datetime } from '../../hap/format.js';
import { INTER_FACE } from '../../styles/fonts.js';

export const W = {
  sessions: '6ad9aacbcf181d9d863397cc', configs: '6ad9aab28b55cec05721f228', methods: '6ad9aa9f021d1ae0606ccf5b', variants: '6aa90c161204328eb1af1b82',
  products: '6aa8ea0c4a22ad87b728cf0b', taxes: '6aad1034805aef703286ac2f', orders: '6ad9d4a58b55cec05721fde6', lines: '6ad9d4bfcf181d9d8633a2aa',
  payments: '6ad9d4d8fe0c0b51fb8e347c', companies: '6ad980d7021d1ae0606cc6d8', cashMoves: '6b110da7e65be97d2480a913', counts: '6b18f1af6833155b66a4ccff',
};
// the letters in front say whose field it is, as in register.jsx
export const F = {
  cfgName: '6ad9aab2fe0c0b51fb8e2607', cfgCompany: '6ad9aab2fe0c0b51fb8e2608', cfgDiscProduct: '6b2ae201ee32e0febcf08aec',
  sesName: '6ad9aacb8b55cec05721f232', sesConfig: '6ad9aacb8b55cec05721f233', sesUser: '6ad9aacb8b55cec05721f235', sesState: '6ad9aacb8b55cec05721f236',
  sesStart: '6ad9aacb8b55cec05721f237', sesStop: '6ad9aacb8b55cec05721f238', sesOpening: '6ad9aacb8b55cec05721f239', sesOpeningNote: '6ad9aacb8b55cec05721f23a',
  sesCounted: '6ad9aacb8b55cec05721f23b', sesNote: '6ad9aacb8b55cec05721f23c', sesExpected: '6adae8848b55cec057221c86', sesChange: '6ae98f628b55cec05723c524',
  pmType: '6ad9aa9fcf181d9d8633979d', vTmpl: '6aa90c7d4a22ad87b728e9f0', pTabs: '6b2ae2003c113f17705fad23',
  tName: '6aad104e7d58b0f4493141f9', tKind: '6aad104e7d58b0f4493141fb', tAmount: '6aad104e7d58b0f4493141fc',
  oName: '6ad9d4a68b55cec05721fdf0', oSession: '6ad9d4a68b55cec05721fdf1', oDate: '6ad9d4a68b55cec05721fdf5', oUser: '6ad9d4a68b55cec05721fdf6',
  oState: '6ad9d4a68b55cec05721fdf7', oTotal: '6ad9d4f8021d1ae0606cd7bb', oChange: '6ae9d8a3cf693fce891ca7d3', oRefundOf: '6ae993d1cf181d9d86356ac4',
  oRounding: '6b2ad9e7ee32e0febcf089b3', oInvoice: '6b14c218e65be97d24815c16', oShop: '6b17fdc0e65be97d2481eccb',
  lOrder: '6ad9d4bfcf181d9d8633a2b5', lProduct: '6ad9d4bfcf181d9d8633a2b7', lPrice: '6ad9d4bfcf181d9d8633a2b9', lQty: '6ad9d4bfcf181d9d8633a2ba',
  lDisc: '6ad9d4bfcf181d9d8633a2bb', lTax: '6ad9d4bfcf181d9d8633a2bc', lTaxRate: '6ad9d4cdfe0c0b51fb8e346b', lTaxIds: '6b2ad9c44c38d63d3e7f57fe',
  lRate: '6b2ad9c44c38d63d3e7f57ff', lRateIn: '6b2ad9c44c38d63d3e7f5800', lCateg: '6b2abdd04c38d63d3e7f4dbb', lComboParent: '6adaf90dcf181d9d8633c436', lPlace: '6b2b97423c113f177061ddad', lSub: '6ad9d4cdfe0c0b51fb8e346c',
  lTaxSum: '6ad9d4cdfe0c0b51fb8e346d', lTotal: '6ad9d4cdfe0c0b51fb8e346e',
  pyOrder: '6ad9d4d8cf693fce891ab866', pyMethod: '6ad9d4d8cf693fce891ab868', pyAmount: '6ad9d4d8cf693fce891ab86a', pySession: '6adae743cf181d9d8633c2c3',
  coName: '6ad980d7021d1ae0606cc6d9', coSst: '6ad98204cf181d9d86338da2', coAddress: '6b2a82993c113f17705f93ae', coRegistration: '6b2a82993c113f17705f93af',
  cmSession: '6b110dae7b41a95eb71ff786', cmType: '6b110dae7b41a95eb71ff788', cmAmount: '6b110dae7b41a95eb71ff789', cmReason: '6b110da7e65be97d2480a914',
  ctSession: '6b18f1c37b41a95eb7215a1f', ctName: '6b18f1af6833155b66a4cd00', ctMethod: '6b18f1b6e65be97d24822366', ctCounted: '6b18f1b6e65be97d24822369',
};
export const K = {
  sesClosing: '9696c732-9a76-476c-bfb8-f591cad6e04d', sesClosed: 'f409dc63-2a41-45f6-97d2-7b180c0f755d', oPaid: '33b849b3-2374-43a8-a253-f34446a64f47',
  oPosted: '06ac3f60-8ac2-496d-98e7-d994a578666b', oCancelled: '36e1fd7e-e1fa-4ef8-903f-4a5c76a98daa', pmCash: 'af7ae9dd-0516-42fd-9c5b-c8d566c4987e',
  tPercent: 'a7101f45-bf00-4b19-98bd-08c62094258a', cmOut: '9d0f3c1e-52a7-5b1c-8d41-2f6a0c7e1b02',
};

// The till's sales report, of one session or of a period: Odoo's Sales Details (point_of_sale report_sale_details.py), with the cashiers added.
// Plain functions, no screen: `gatherSales` reads through the function it is given, `saleDetails` adds up, `detailsPage` writes the report for A4 and
// `detailsSlip` for the receipt printer. report.jsx shows the page, register.jsx prints the slip. Tried by details_check.js (node).

// what: {session: id} or {from, to, shops: [ids]}. read(worksheet, filters) gives every record that fits. Gives plain records for `saleDetails`.
export async function gatherSales(read, names, what) {
  const { W, F, K } = names;
  const is = (field, list) => [{ controlId: field, dataType: 29, spliceType: 1, filterType: 24, values: list }];
  const during = (field) => [{ controlId: field, dataType: 16, spliceType: 1, filterType: 31, dateRange: 18, minValue: what.from, maxValue: what.to }];
  // the records that belong to these: a hundred asked for at a time, three questions at once
  const among = async (ws, field, list) => {
    const parts = [], out = [];
    for (let i = 0; i < list.length; i += 100) parts.push(list.slice(i, i + 100));
    for (let i = 0; i < parts.length; i += 3) (await Promise.all(parts.slice(i, i + 3).map((p) => read(ws, is(field, p))))).forEach((r) => out.push(...r));
    return out;
  };
  const of = (field) => (what.shops && what.shops.length ? is(field, what.shops) : []);
  const [found, opened, shops, taxRows, methods, tabbed] = await Promise.all([
    read(W.orders, what.session ? is(F.oSession, [what.session]) : during(F.oDate).concat(of(F.oShop))),
    what.session ? read(W.sessions, [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, values: [what.session] }]) : read(W.sessions, during(F.sesStart).concat(of(F.sesConfig))),
    read(W.configs, []), read(W.taxes, []), read(W.methods, []),
    read(W.products, [{ controlId: F.pTabs, dataType: 29, spliceType: 1, filterType: 8 }])]);
  if (found.length >= 10000) throw new Error('More than 10,000 orders. Choose a shorter period, or one shop.');
  const orders = found.filter((o) => [K.oPaid, K.oPosted, K.oCancelled].includes(keys(o[F.oState])[0])), mine = orders.map((o) => o.rowid), boxes = opened.map((s) => s.rowid);
  const [lines, paid, taken, moves, counts, kinds] = await Promise.all([among(W.lines, F.lOrder, mine), among(W.payments, F.pyOrder, mine), what.session ? null : among(W.payments, F.pySession, boxes),
    among(W.cashMoves, F.cmSession, boxes), among(W.counts, F.ctSession, boxes), among(W.variants, F.vTmpl, tabbed.map((p) => p.rowid))]);
  // the category a product is shown under: its first Point of Sale Category, or else its product category
  const tab = {}, tabOf = {};
  tabbed.forEach((p) => { tab[p.rowid] = (rel(p[F.pTabs])[0] || {}).name || ''; });
  kinds.forEach((v) => { tabOf[v.rowid] = tab[one(v[F.vTmpl])] || ''; });
  const cash = {}, taxes = {}, off = {}, shopOf = {};
  methods.forEach((m) => { cash[m.rowid] = keys(m[F.pmType])[0] === K.pmCash; });
  taxRows.forEach((t) => { taxes[t.rowid] = { name: t[F.tName] || '', rate: num(t[F.tAmount]), percent: keys(t[F.tKind])[0] === K.tPercent }; });
  shops.forEach((s) => { off[s.rowid] = one(s[F.cfgDiscProduct]); shopOf[s.rowid] = s[F.cfgName] || ''; });
  const pay = (p) => { const m = rel(p[F.pyMethod])[0] || {}; return { order: one(p[F.pyOrder]), session: one(p[F.pySession]), method: m.sid || '', name: m.name || 'Payment', cash: !!cash[m.sid], amount: num(p[F.pyAmount]) }; };
  // what is in a combo stands behind its name, in the order of the lines
  const inside = {};
  lines.slice().sort((a, b) => num(a[F.lPlace]) - num(b[F.lPlace])).forEach((l) => { const c = one(l[F.lComboParent]); if (c) (inside[c] = inside[c] || []).push((rel(l[F.lProduct])[0] || {}).name || 'Product'); });
  const global = {};
  orders.forEach((o) => { global[o.rowid] = off[one(o[F.oShop])] || ''; });
  return {
    taxes, shops: shops.map((s) => ({ id: s.rowid, name: s[F.cfgName] || '', company: one(s[F.cfgCompany]) })),
    orders: orders.map((o) => {
      const who = rel(o[F.oUser])[0] || {}, invoice = rel(o[F.oInvoice])[0];
      return { id: o.rowid, name: o[F.oName] || '', session: one(o[F.oSession]), sessionName: (rel(o[F.oSession])[0] || {}).name || '', shopId: one(o[F.oShop]), at: String(o[F.oDate] || ''), shop: shopOf[one(o[F.oShop])] || '', cashier: { id: who.accountId || '', name: who.fullname || 'No cashier' }, paid: keys(o[F.oState])[0] !== K.oCancelled,
        refund: ids(o[F.oRefundOf]).length > 0 || num(o[F.oTotal]) < 0, total: num(o[F.oTotal]), rounding: num(o[F.oRounding]), change: num(o[F.oChange]), invoice: invoice ? invoice.name || '' : '' };
    }),
    lines: lines.map((l) => {
      const p = rel(l[F.lProduct])[0] || {}, kind = rel(l[F.lCateg])[0], order = one(l[F.lOrder]);
      return { order, product: p.sid || '', name: (p.name || 'Product') + (inside[l.rowid] ? ' (' + inside[l.rowid].join(', ') + ')' : ''), categ: tabOf[p.sid] || (kind && kind.name ? String(kind.name).split('/').pop().trim() : '') || 'Not Categorized', price: num(l[F.lPrice]), qty: num(l[F.lQty]), disc: num(l[F.lDisc]),
        taxIds: l[F.lTaxIds] ? String(l[F.lTaxIds]).split(',').filter(Boolean) : ids(l[F.lTax]), rates: filled(l[F.lRate]) ? { all: num(l[F.lRate]), included: num(l[F.lRateIn]) } : { all: num(l[F.lTaxRate]), included: 0 },
        sub: num(l[F.lSub]), tax: num(l[F.lTaxSum]), total: num(l[F.lTotal]), whole: !!p.sid && p.sid === global[order] };
    }),
    payments: paid.map(pay), taken: (taken || paid).map(pay),
    sessions: opened.map((s) => ({ id: s.rowid, name: s[F.sesName] || '', shop: (rel(s[F.sesConfig])[0] || {}).name || '', state: keys(s[F.sesState])[0] === K.sesClosed ? 'closed' : keys(s[F.sesState])[0] === K.sesClosing ? 'closing' : 'open',
      by: (rel(s[F.sesUser])[0] || {}).fullname || '', from: String(s[F.sesStart] || '').slice(0, 19), to: String(s[F.sesStop] || '').slice(0, 19), openNote: s[F.sesOpeningNote] || '', note: s[F.sesNote] || '',
      opening: num(s[F.sesOpening]), expected: num(s[F.sesExpected]), counted: num(s[F.sesCounted]), change: num(s[F.sesChange]),
      moves: moves.filter((m) => one(m[F.cmSession]) === s.rowid).map((m) => ({ out: keys(m[F.cmType])[0] === K.cmOut, reason: m[F.cmReason] || '', amount: num(m[F.cmAmount]) })),
      counts: counts.filter((c) => one(c[F.ctSession]) === s.rowid).map((c) => ({ method: one(c[F.ctMethod]), name: c[F.ctName] || '', counted: filled(c[F.ctCounted]) ? num(c[F.ctCounted]) : null })) })),
  };
}

// The report. cashier: an account's id for one cashier only ('' for all); the count of the drawer is then left out, as it is nobody's own.
export function saleDetails(d, cashier) {
  const sum = (list, f) => R(list.reduce((a, x) => a + f(x), 0));
  const chosen = d.orders.filter((o) => !cashier || o.cashier.id === cashier), orders = chosen.filter((o) => o.paid), by = {};
  orders.forEach((o) => { by[o.id] = o; });
  const lines = d.lines.filter((l) => by[l.order]), gone = {};
  chosen.filter((o) => !o.paid).forEach((o) => { gone[o.id] = o; });
  // products by category, a product at another price or discount on a line of its own; the discount on the whole sale at the end
  const part = (list) => {
    const groups = {}, whole = list.filter((l) => l.whole);
    list.filter((l) => !l.whole).forEach((l) => {
      const g = groups[l.categ] = groups[l.categ] || { name: l.categ, items: {} }, k = [l.product, l.name, l.price, l.disc].join('|');
      const i = g.items[k] = g.items[k] || { name: l.name, price: l.price, disc: l.disc, qty: 0, sub: 0, total: 0 };
      i.qty = Math.round((i.qty + Math.abs(l.qty)) * 1e6) / 1e6; i.sub = R(i.sub + l.sub); i.total = R(i.total + l.total);
    });
    const say = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.price - b.price || a.disc - b.disc);
    const out = Object.values(groups).sort(say).map((g) => { const items = Object.values(g.items).sort(say); return { name: g.name, items, qty: Math.round(items.reduce((a, i) => a + i.qty, 0) * 1e6) / 1e6, sub: sum(items, (i) => i.sub), total: sum(items, (i) => i.total) }; });
    return { groups: out, qty: Math.round(out.reduce((a, g) => a + g.qty, 0) * 1e6) / 1e6, whole: whole.length ? { sub: sum(whole, (l) => l.sub), total: sum(whole, (l) => l.total) } : null, sub: sum(list, (l) => l.sub), total: sum(list, (l) => l.total) };
  };
  const taxed = (list) => {
    const rows = taxTotals([].concat(...list.filter((l) => l.taxIds.some((t) => d.taxes[t])).map((l) => taxParts({ sub: l.sub, tax: l.tax }, l.taxIds, d.taxes)))).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const free = list.filter((l) => !l.taxIds.some((t) => d.taxes[t]));
    if (free.length) rows.push({ id: '', name: 'No Taxes', base: sum(free, (l) => l.sub), amount: sum(free, (l) => l.tax) });
    return { rows, base: sum(list, (l) => l.sub), amount: sum(list, (l) => l.tax) };
  };
  const sold = lines.filter((l) => !by[l.order].refund), back = lines.filter((l) => by[l.order].refund);
  // what each method took, the change taken off the largest cash payment of its order
  const net = (list, given) => {
    const pays = list.map((p) => ({ ...p })), out = {};
    given.filter((o) => o.change).forEach((o) => { const c = pays.filter((p) => p.order === o.id && p.cash).sort((a, b) => b.amount - a.amount)[0]; if (c) c.amount = R(c.amount - o.change); else pays.push({ method: 'change', name: 'Change given', cash: true, amount: -o.change }); });
    pays.forEach((p) => { const m = out[p.method] = out[p.method] || { id: p.method, name: p.name, cash: p.cash, amount: 0 }; m.amount = R(m.amount + p.amount); });
    return Object.values(out).sort((a, b) => (a.cash === b.cash ? (a.name < b.name ? -1 : 1) : a.cash ? -1 : 1));
  };
  const methods = net(d.payments.filter((p) => by[p.order]), orders);
  const cut = lines.filter((l) => l.disc > 0 && !l.whole), wholes = lines.filter((l) => l.whole), people = {};
  orders.forEach((o) => { const c = people[o.cashier.id] = people[o.cashier.id] || { name: o.cashier.name, orders: 0, refunds: 0, total: 0 }; c.orders += 1; c.refunds += o.refund ? 1 : 0; c.total = R(c.total + o.total); });
  const total = sum(orders, (o) => o.total), rounding = sum(orders, (o) => o.rounding), paid = sum(methods, (m) => m.amount);
  const invoiced = orders.filter((o) => o.invoice).map((o) => ({ name: o.invoice, order: o.name, total: o.total }));
  return {
    count: orders.length, untaxed: sum(lines, (l) => l.sub), tax: sum(lines, (l) => l.tax), total, rounding, paid, off: R(total + rounding - paid),
    sold: part(sold), soldTaxes: taxed(sold), back: part(back), backTaxes: taxed(back), cancelled: Object.keys(gone).length, gone: part(d.lines.filter((l) => gone[l.order])),
    discounts: { lines: cut.length, amount: sum(cut, (l) => lineSums(l.price, l.qty, 0, l.rates).total - l.total), sales: Array.from(new Set(wholes.map((l) => l.order))).length, onSales: -sum(wholes, (l) => l.total) + 0 },
    methods, invoices: invoiced, invoiceTotal: sum(invoiced, (i) => i.total), cashiers: Object.values(people).sort((a, b) => (a.name < b.name ? -1 : 1)),
    sessions: cashier ? [] : d.sessions.map((s) => {
      const took = {}, over = s.state !== 'open';
      d.taken.filter((p) => p.session === s.id).forEach((p) => { const m = took[p.method] = took[p.method] || { id: p.method, name: p.name, cash: p.cash, amount: 0 }; m.amount = R(m.amount + p.amount); });
      const inCash = Object.values(took).filter((m) => m.cash).map((m) => m.name).sort();
      const rows = [{ name: inCash.join(', ') || 'Cash', expected: s.expected, counted: over ? s.counted : null, gap: over ? R(s.counted - s.expected) : null,
        moves: [{ name: 'Opening', amount: s.opening }].concat(s.moves.map((m) => ({ name: (m.out ? 'Cash out: ' : 'Cash in: ') + m.reason, amount: m.out ? -m.amount : m.amount }))) }];
      Object.values(took).filter((m) => !m.cash).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((m) => {
        const c = s.counts.find((x) => x.method === m.id), counted = c && c.counted !== null ? c.counted : null;
        rows.push({ name: m.name, expected: m.amount, counted, gap: counted === null ? null : R(counted - m.amount), moves: [] });
      });
      return { ...s, rows };
    }),
  };
}

// ── on paper ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
export function plainText(t) { return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
export function amount(x) { const s = Math.abs(x).toFixed(2).split('.'); return (R(x) < 0 ? '-' : '') + s[0].replace(/\B(?=(\d{3})+$)/g, ',') + '.' + s[1]; }
export function pieces(q) { return String(Math.round(q * 1e4) / 1e4); }

// head: {title, session, period, shops, company: {name, address, registration, sst}, asOf, by, cashier}
export function detailsPage(r, head) {
  const t = plainText, num2 = (x) => '<td class="n">' + (x === null ? '' : amount(x)) + '</td>';
  const row = (cells, kind) => '<tr' + (kind ? ' class="' + kind + '"' : '') + '>' + cells.join('') + '</tr>';
  const table = (heads, rows) => '<table>' + (heads.length ? '<thead><tr>' + heads.map((h, i) => '<th' + (i ? ' class="n"' : '') + '>' + t(h) + '</th>').join('') + '</tr></thead>' : '') + '<tbody>' + rows.join('') + '</tbody></table>';
  const block = (title, inner, narrow) => '<section' + (narrow ? ' class="half"' : '') + '><h2>' + t(title) + '</h2>' + inner + '</section>';
  const goods = (title, p) => (p.groups.length || p.whole ? block(title, table(['Product', 'Quantity', 'Untaxed', 'With tax'], [].concat(...p.groups.map((g) => [row(['<td>' + t(g.name) + '</td>', '<td class="n">' + pieces(g.qty) + '</td>', num2(g.sub), num2(g.total)], 'b')]
    .concat(g.items.map((i) => row(['<td class="in">' + t(i.name) + '<span class="s"> ' + amount(i.price) + (i.disc ? ' · Disc: ' + pieces(i.disc) + '%' : '') + '</span></td>', '<td class="n">' + pieces(i.qty) + '</td>', num2(i.sub), num2(i.total)])))))
    .concat(p.whole ? [row(['<td>Discount on the whole sale</td>', '<td></td>', num2(p.whole.sub), num2(p.whole.total)], 'b')] : [])
    .concat([row(['<td>Total</td>', '<td class="n">' + pieces(p.qty) + '</td>', num2(p.sub), num2(p.total)], 'sum')]))) : '');
  const taxes = (title, x) => (x.rows.length ? block(title, table(['Tax', 'Tax amount', 'Base amount', 'Total'], x.rows.map((a) => row(['<td>' + t(a.name) + '</td>', num2(a.amount), num2(a.base), num2(R(a.amount + a.base))]))
    .concat([row(['<td>Total</td>', num2(x.amount), num2(x.base), num2(R(x.amount + x.base))], 'sum')]))) : '');
  const co = head.company || {}, d = r.discounts;
  const control = (s) => '<div class="keep"><p><b>' + t(s.name) + '</b> · ' + t(s.shop) + ' · opened ' + t(datetime(s.from)) + (s.by ? ' by ' + t(s.by) : '') + (s.state === 'closed' ? ', closed ' + t(datetime(s.to)) : s.state === 'closing' ? ', being closed' : ', still open') + '</p>'
    + table(['Payment method', 'Expected', 'Counted', 'Difference'], [].concat(...s.rows.map((m) => [row(['<td>' + t(m.name) + '</td>', num2(m.expected), num2(m.counted), num2(m.gap)], 'b')].concat(m.moves.map((v) => row(['<td class="in">' + t(v.name) + '</td>', num2(v.amount), '<td></td>', '<td></td>']))))))
    + (s.openNote ? '<p><b>Opening of session note:</b><br>' + t(s.openNote).replace(/\n/g, '<br>') + '</p>' : '') + (s.note ? '<p><b>End of session note:</b><br>' + t(s.note).replace(/\n/g, '<br>') + '</p>' : '') + '</div>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + t([head.title, head.session || head.period].filter(Boolean).join(' ')) + '</title><style>'
    + INTER_FACE + '@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:12px/1.45 Inter,"Noto Sans CJK SC",sans-serif;color:#151A21;margin:0;padding:16px;background:#fff}@media print{body{padding:0}}'
    + 'header{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #082C5E;padding-bottom:8px}header .who{font-size:12px;white-space:pre-line;max-width:40%}h1{font-size:20px;margin:0}header .what{text-align:right}'
    + 'h2{font-size:14px;background:#EBF0F6;padding:4px 8px;margin:16px 0 4px;break-after:avoid}table{width:100%;border-collapse:collapse}th{text-align:left;font-size:10px;color:#4E535C;border-bottom:1px solid #C1C7CF;padding:4px 8px}'
    + 'td{padding:4px 8px;border-bottom:1px solid #E0E5EC;vertical-align:top}tr{break-inside:avoid}.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.in{padding-left:24px}.s{color:#4E535C;font-size:10px}'
    + '.b td{font-weight:bold}.sum td{font-weight:bold;border-top:1px solid #151A21;border-bottom:none}.half{width:60%}.keep{break-inside:avoid;margin-bottom:8px}p{margin:8px}.warn{background:#FFF5E0;padding:8px;margin:12px 0 0}</style></head><body>'
    + '<header><div class="who"><b>' + t(co.name) + '</b>' + ['address', 'registration'].filter((k) => co[k]).map((k) => '\n' + t(co[k])).join('') + (co.sst && co.sst !== 'NA' ? '\nSST ' + t(co.sst) : '') + '</div><div class="what"><h1>' + t(head.title) + '</h1>'
    + [head.session && 'Session ID: ' + head.session, head.period, head.shops && 'Point of Sale: ' + head.shops, head.cashier && 'Cashier: ' + head.cashier, 'As of ' + head.asOf + (head.by ? ', printed by ' + head.by : '')].filter(Boolean).map((x) => '<div>' + t(x) + '</div>').join('') + '</div></header>'
    + (r.count || r.sessions.length ? '' : '<p>Nothing was sold.</p>')
    + (r.off ? '<p class="warn">The payments do not come to the sales: ' + amount(r.off) + ' is missing (RM).</p>' : '')
    + goods('Sales', r.sold) + taxes('Taxes on sales', r.soldTaxes) + goods('Refunds', r.back) + taxes('Taxes on refunds', r.backTaxes)
    + (r.methods.length ? block('Payments', table([], r.methods.map((m) => row(['<td>' + t(m.name) + '</td>', num2(m.amount)])).concat([row(['<td>Total</td>', num2(r.paid)], 'sum')])), true) : '')
    + (r.cashiers.length ? block('Sales by cashier', table(['Cashier', 'Orders', 'Refunds', 'Total'], r.cashiers.map((c) => row(['<td>' + t(c.name) + '</td>', '<td class="n">' + c.orders + '</td>', '<td class="n">' + (c.refunds || '') + '</td>', num2(c.total)])))) : '')
    + (d.lines || d.sales ? block('Discounts', table(['', 'Number', 'Amount'], [row(['<td>On single products</td>', '<td class="n">' + d.lines + '</td>', num2(d.amount)]), row(['<td>On whole sales</td>', '<td class="n">' + d.sales + '</td>', num2(d.onSales)])]), true) : '')
    + (r.invoices.length ? block('Invoices', table(['Invoice', 'Order', 'Total'], r.invoices.map((i) => row(['<td>' + t(i.name) + '</td>', '<td class="n">' + t(i.order) + '</td>', num2(i.total)])).concat([row(['<td>Total</td>', '<td></td>', num2(r.invoiceTotal)], 'sum')]))) : '')
    + block('Session Control', table([], [row(['<td>Number of transactions</td>', '<td class="n">' + r.count + '</td>']), row(['<td>Total (RM)</td>', num2(r.total)], 'b')].concat(r.rounding ? [row(['<td>Cash Rounding</td>', num2(r.rounding)])] : [])
      .concat(r.cancelled ? [row(['<td>Cancelled orders</td>', '<td class="n">' + r.cancelled + '</td>'])] : [])) + r.sessions.map(control).join(''))
    + '</body></html>';
}

// the same for the receipt printer, as the register prints it: categories and products with tax, payments, taxes, the count of the drawer
export function detailsSlip(r, head) {
  const t = plainText, line = (a, b, kind) => '<div class="l' + (kind ? ' ' + kind : '') + '"><span>' + t(a) + '</span><span>' + t(b) + '</span></div>', rule = '<hr>', title = (x) => '<div class="h">' + x + '</div>';
  const goods = (name, p) => (p.groups.length || p.whole ? rule + title(name) + p.groups.map((g) => line(pieces(g.qty) + 'x ' + g.name, amount(g.total), 'b') + g.items.map((i) => line(pieces(i.qty) + 'x ' + i.name + (i.disc ? ' -' + pieces(i.disc) + '%' : ''), amount(i.total), 'in')).join('')).join('')
    + (p.whole ? line('Discount on the whole sale', amount(p.whole.total), 'b') : '') : '');
  const allTaxes = taxTotals(r.soldTaxes.rows.concat(r.backTaxes.rows)), co = head.company || {};
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + t([head.title, head.session].filter(Boolean).join(' ')) + '</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.35 Arial,Helvetica,sans-serif;width:72mm;margin:0;color:#000}'
    + '.l{display:flex;justify-content:space-between;gap:6px}.l span:last-child{white-space:nowrap}.b{font-weight:bold}.in{padding-left:8px}.h{text-align:center;font-weight:bold;font-size:14px;margin:4px 0}.c{text-align:center;white-space:pre-line}hr{border:none;border-top:1px dashed #000;margin:6px 0}</style></head><body>'
    + title(t(head.title)) + '<div class="c">' + t([head.session, head.period, head.shops].filter(Boolean).join('\n')) + '</div>' + goods('SOLD', r.sold) + goods('REFUNDED', r.back) + goods('CANCELLED', r.gone)
    + rule + title('PAYMENTS') + r.methods.map((m) => line(m.name, amount(m.amount))).join('') + rule + title('TAXES') + allTaxes.map((x) => line(x.name, amount(x.amount))).join('')
    + rule + title('TOTAL') + line('Orders', String(r.count)) + line('Total', amount(r.total), 'b') + (r.rounding ? line('Rounding', amount(r.rounding)) : '') + line('Total paid', amount(r.paid), 'b')
    + r.sessions.map((s) => rule + title('DRAWER') + s.rows.map((m) => (m.moves.length ? m.moves.map((v) => line(v.name, amount(v.amount), 'in')).join('') : '') + line(m.name + ' expected', amount(m.expected), 'b') + (m.counted === null ? '' : line('Counted', amount(m.counted), 'in') + line('Difference', amount(m.gap), 'in'))).join('')
      + (s.openNote ? '<div>Opening note: ' + t(s.openNote).replace(/\n/g, '<br>') + '</div>' : '') + (s.note ? '<div>Closing note: ' + t(s.note).replace(/\n/g, '<br>') + '</div>' : '')).join('')
    + rule + '<div class="c">' + t([co.name, co.address, co.registration, 'As of ' + head.asOf + (head.by ? ', ' + head.by : '')].filter(Boolean).join('\n')) + '</div></body></html>';
}

// a page of its own sent to the printer, without anything of the screen around it
export function printPage(html) {
  const doc = window.document, f = doc.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.onload = () => { f.contentDocument.fonts.ready.then(() => setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 200)); };
  f.srcdoc = html;
  doc.body.appendChild(f);
}
