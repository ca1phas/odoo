function SalesDetails({ value, onChange, disabled, formData, env, currentControl }) {
  // The till's sales report on the screen, ready to print: the custom field "Sales Report" of Sessions shows its session, the one of the worksheet
  // Sales Details any period and any shops. It runs in the browser like the register, reads as the signed-in user and writes nothing.
  // Keep this component as the first declaration in the script. What it adds up and prints is details.js (with sums.js and basics.js, joined in
  // behind it). Change it in the repository only (nocoly/build/till, saved by tillreport.py `code`); notes: nocoly/worksheets/54-pos-register.md.
  const W = {
    sessions: '6ad9aacbcf181d9d863397cc', configs: '6ad9aab28b55cec05721f228', methods: '6ad9aa9f021d1ae0606ccf5b', variants: '6aa90c161204328eb1af1b82',
    products: '6aa8ea0c4a22ad87b728cf0b', taxes: '6aad1034805aef703286ac2f', orders: '6ad9d4a58b55cec05721fde6', lines: '6ad9d4bfcf181d9d8633a2aa',
    payments: '6ad9d4d8fe0c0b51fb8e347c', companies: '6ad980d7021d1ae0606cc6d8', cashMoves: '6b110da7e65be97d2480a913', counts: '6b18f1af6833155b66a4ccff',
  };
  // the letters in front say whose field it is, as in register.jsx
  const F = {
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
  const K = {
    sesClosing: '9696c732-9a76-476c-bfb8-f591cad6e04d', sesClosed: 'f409dc63-2a41-45f6-97d2-7b180c0f755d', oPaid: '33b849b3-2374-43a8-a253-f34446a64f47',
    oPosted: '06ac3f60-8ac2-496d-98e7-d994a578666b', oCancelled: '36e1fd7e-e1fa-4ef8-903f-4a5c76a98daa', pmCash: 'af7ae9dd-0516-42fd-9c5b-c8d566c4987e',
    tPercent: 'a7101f45-bf00-4b19-98bd-08c62094258a', cmOut: '9d0f3c1e-52a7-5b1c-8d41-2f6a0c7e1b02',
  };

  const fd = formData || {};
  const session = fd[F.sesName] ? (fd.rowid && fd.rowid.value) || '' : '';       // on a session's form: this session only
  const onSession = !!fd[F.sesName];
  const me = (window.parent && window.parent.md && window.parent.md.global && window.parent.md.global.Account) || {};
  const [from, setFrom] = useState(dayStart(0)), [to, setTo] = useState(dayEnd(0));
  const [shops, setShops] = useState([]);                                        // ids; none: all of them
  const [known, setKnown] = useState([]);                                        // every shop, once read
  const [cashier, setCashier] = useState('');
  const [data, setData] = useState(null);                                        // {sales, companies, asOf, from, to, shops}
  const [state, setState] = useState({ busy: false, error: '' });
  const paper = useRef(null);
  const asked = useRef(0);

  async function read(worksheetId, filterControls) {
    const P = window.parent, out = [];
    if (!P || typeof P.mdyAPI !== 'function') throw new Error('Open this record inside Nocoly to see the report.');
    for (let page = 1; page < 21; page++) {
      const r = await P.mdyAPI('Worksheet', 'GetFilterRows', { worksheetId, pageSize: 500, pageIndex: page, searchType: 1, status: 1, getType: 7, keyWords: '', filterControls, sortControls: [] });
      if (!r || r.resultCode !== 1) throw new Error(r && r.resultCode === 7 ? 'You do not have the right to read all of this report (' + Object.keys(W).find((k) => W[k] === worksheetId) + '). Ask an administrator.' : 'The report could not be read. Try again.');
      out.push(...(r.data || []));
      if (!r.data || r.data.length < 500) break;
    }
    return out;
  }
  async function load(what) {
    const no = ++asked.current, w = { from, to, shops, ...what };
    if (!onSession && (!w.from || !w.to || w.from > w.to)) { setState({ busy: false, error: 'The end of the period is before its start.' }); return; }
    setState({ busy: true, error: '' });
    try {
      const [sales, companies] = await Promise.all([gatherSales(read, { W, F, K }, onSession ? { session } : { from: w.from.replace('T', ' ') + ':00', to: w.to.replace('T', ' ') + ':59', shops: w.shops }), read(W.companies, []).catch(() => [])]);
      if (no !== asked.current) return;                                          // another period was asked for meanwhile
      setKnown(sales.shops); setCashier(''); setData({ sales, companies, asOf: sayMoment(stamp(new Date())), ...w }); setState({ busy: false, error: '' });
    } catch (e) { if (no === asked.current) setState({ busy: false, error: e.message || String(e) }); }
  }
  useEffect(() => { if (!onSession) load(); }, []);

  // dates as everywhere in EMS: DD/MM/YYYY hh:mm:ss AM/PM
  const sayMoment = (v) => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/); if (!m) return String(v || ''); const h = Number(m[4]); return m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + String(h % 12 || 12).padStart(2, '0') + ':' + m[5] + ':' + (m[6] || '00') + (h < 12 ? ' AM' : ' PM') : ''); };
  const period = (a, b) => { setFrom(a); setTo(b); load({ from: a, to: b }); };
  const stale = !onSession && !!data && (data.from !== from || data.to !== to);         // a time was typed and the paper is of before
  const follow = () => { if (stale && !state.busy) load(); };
  const toggle = (id) => { const next = shops.includes(id) ? shops.filter((x) => x !== id) : shops.concat([id]); setShops(next); load({ shops: next }); };
  let html = '';
  if (data) {
    const s = data.sales, here = onSession ? s.sessions[0] || {} : {}, chosen = s.shops.filter((x) => (onSession ? x.name === here.shop : !data.shops.length || data.shops.includes(x.id)));
    const c = data.companies.find((x) => chosen.some((y) => y.company === x.rowid)) || data.companies[0] || {}, who = s.orders.find((o) => o.cashier.id === cashier);
    html = detailsPage(saleDetails(s, cashier), {
      title: onSession ? 'Daily Sales Report ' + (here.state === 'closed' ? 'Z' : 'X') : 'Sales Details', session: here.name || '', period: onSession ? [here.from, here.to].filter(Boolean).map(sayMoment).join(' – ') : sayMoment(data.from) + ' – ' + sayMoment(data.to),
      shops: onSession ? here.shop : data.shops.length ? chosen.map((x) => x.name).join(', ') : 'all', cashier: cashier && who ? who.cashier.name : '', asOf: data.asOf, by: me.fullname || '',
      company: { name: c[F.coName], address: c[F.coAddress], registration: c[F.coRegistration], sst: c[F.coSst] },
    });
  }
  const names = {}; if (data) data.sales.orders.forEach((o) => { names[o.cashier.id] = o.cashier.name; });
  const people = Object.entries(names).sort((a, b) => (a[1] < b[1] ? -1 : 1));
  const button = (on) => 'px-2.5 py-1.5 rounded-lg border disabled:opacity-50 whitespace-nowrap ' + (on ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white hover:bg-slate-50');
  const quick = [['Today', dayStart(0), dayEnd(0)], ['Yesterday', dayStart(-1), dayEnd(-1)], ['This week', weekStart(), dayEnd(0)], ['This month', monthStart(0), dayEnd(0)], ['Last month', monthStart(-1), monthEnd(-1)]];
  return (
    <div className="h-screen min-h-[420px] flex flex-col bg-slate-100 rounded-xl overflow-hidden text-slate-800 text-sm">
      <div className="bg-white border-b px-3 py-2 flex flex-wrap items-center gap-2 shrink-0">
        {!onSession && quick.map((q) => <button key={q[0]} onClick={() => period(q[1], q[2])} disabled={state.busy} className={button(q[1] === from && q[2] === to)}>{q[0]}</button>)}
        {!onSession && <><label className="relative border rounded-lg px-2 py-1 bg-white">{sayMoment(from) || 'From'}<input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} onBlur={follow} onClick={(e) => { try { e.target.showPicker(); } catch (x) { /* typed instead */ } }} className="absolute inset-0 w-full opacity-0" /></label>
          <span>to</span><label className="relative border rounded-lg px-2 py-1 bg-white">{sayMoment(to) || 'To'}<input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} onBlur={follow} onClick={(e) => { try { e.target.showPicker(); } catch (x) { /* typed instead */ } }} className="absolute inset-0 w-full opacity-0" /></label></>}
        {!onSession && known.length > 1 && known.map((s) => <button key={s.id} onClick={() => toggle(s.id)} disabled={state.busy} className={button(shops.includes(s.id))}>{s.name}</button>)}
        <button onClick={() => load()} disabled={state.busy || (onSession && !session)} className={button(!data) + ' font-semibold'}>{state.busy ? 'Working it out…' : data ? 'Refresh' : 'Show the sales report'}</button>
        {people.length > 1 && <select value={cashier} onChange={(e) => setCashier(e.target.value)} className="border rounded-lg px-2 py-1.5 bg-white"><option value="">All cashiers</option>{people.map((p) => <option key={p[0]} value={p[0]}>{p[1]}</option>)}</select>}
        {data && <button onClick={() => { const w = paper.current && paper.current.contentWindow; if (w) { w.focus(); w.print(); } }} disabled={stale || state.busy} title={stale ? 'The times were changed: the paper is worked out first' : ''} className={button(true) + ' font-semibold ml-auto'}>🖨 Print</button>}
      </div>
      {state.error && <div className="px-3 py-2 text-rose-700 bg-rose-50 shrink-0">{state.error}</div>}
      {html ? <iframe ref={paper} srcDoc={html} title="Sales report" className="flex-1 w-full bg-white border-0"></iframe>
        : <div className="flex-1 flex items-center justify-center text-slate-500">{state.busy ? 'Working it out…' : onSession && !session ? 'Save the session first.' : ''}</div>}
    </div>);
}

// the first and the last minute of a day, a week's Monday, a month, as a date field of the browser wants them; n: days or months from now
function minute(d) { return stamp(d).slice(0, 16).replace(' ', 'T'); }
function dayStart(n) { const d = new Date(); return minute(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); }
function dayEnd(n) { const d = new Date(); return minute(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 23, 59)); }
function weekStart() { const d = new Date(); return dayStart(-((d.getDay() + 6) % 7)); }
function monthStart(n) { const d = new Date(); return minute(new Date(d.getFullYear(), d.getMonth() + n, 1)); }
function monthEnd(n) { const d = new Date(); return minute(new Date(d.getFullYear(), d.getMonth() + n + 1, 0, 23, 59)); }

// The till's sums: taxes, prices, cash rounding and totals. Plain functions without a worksheet, a field or a screen in them.
// till.py `code` joins this file in behind register.jsx when it saves the register; sums_check.js tries it by itself (node).
// The same arithmetic stands in three other places, and they must agree to the sen: the formulas of POS Order Lines (till.py
// `fields`), the formulas of Invoice Lines (07-invoice-lines.md) and the closing entry (pos_closing.js).

// ── money ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Two decimals, a half away from zero, on both sides of zero: a refund comes to exactly what its sale came to. The server's
// formulas give the same figures as long as they are written without spaces (54-pos-register.md, "How HAP rounds").
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100 + 0; }

// ── taxes ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// taxes: {id: {name, rate, percent, included, active, seq, positions: [fiscal position ids], replaces: [tax ids]}}
function byOrder(taxes) { return (a, b) => (taxes[a].seq - taxes[b].seq) || (taxes[a].name < taxes[b].name ? -1 : taxes[a].name > taxes[b].name ? 1 : 0); }
// What a product's taxes become under a fiscal position (account.fiscal.position map_tax; fpos_swap.js does it on orders): every
// tax of the position that lists a product tax under Replaces stands in for it; a tax nothing replaces stays only when it belongs
// to no position or to this one. Without a position they stay as they are. Archived taxes are left out.
function mapTaxes(ids, position, taxes) {
  const out = [];
  const add = (id) => { if (out.indexOf(id) < 0) out.push(id); };
  (ids || []).filter((id) => taxes[id] && taxes[id].active).forEach((id) => {
    if (!position) { add(id); return; }
    const instead = Object.keys(taxes).filter((t) => taxes[t].active && taxes[t].positions.indexOf(position) >= 0 && taxes[t].replaces.indexOf(id) >= 0);
    if (instead.length) instead.forEach(add);
    else if (!taxes[id].positions.length || taxes[id].positions.indexOf(position) >= 0) add(id);
  });
  return out.sort(byOrder(taxes));
}
// {all, included}: the percentages added up, as an invoice line adds them, and how much of it is already in the price.
function ratesOf(ids, taxes) {
  let all = 0, included = 0;
  (ids || []).forEach((id) => {
    const t = taxes[id];
    if (!t || !t.percent) return;
    all += t.rate;
    if (t.included) included += t.rate;
  });
  return { all: Math.round(all * 10000) / 10000, included: Math.round(included * 10000) / 10000 };
}
// One line. `gross` is what the customer sees beside the product: the price with the taxes that are in it.
function lineSums(price, qty, disc, rates) {
  const all = rates.all || 0, inc = rates.included || 0;
  const g = price * qty * (1 - (disc || 0) / 100);
  const inside = R(g * inc / (100 + inc));
  const sub = R(g - inside);
  const tax = R(inside + sub * (all - inc) / 100);
  return { gross: R(g), sub, tax, total: R(sub + tax) };
}
// A line's tax shared over its taxes, as the ledger shares it (ledger_post.js): each its own percentage of the base, the last the rest.
function taxParts(sums, ids, taxes) {
  const list = (ids || []).filter((id) => taxes[id]);
  const paying = list.filter((id) => taxes[id].percent && taxes[id].rate);
  let left = sums.tax;
  return list.map((id) => {
    const t = taxes[id];
    let amount = 0;
    if (paying.indexOf(id) >= 0) { amount = id === paying[paying.length - 1] ? R(left) : R(sums.sub * t.rate / 100); left -= amount; }
    return { id, name: t.name, rate: t.rate, base: sums.sub, amount };
  });
}
// Several lines' parts added up, one entry per tax, in the taxes' order.
function taxTotals(parts) {
  const by = {}, order = [];
  parts.forEach((p) => {
    if (!by[p.id]) { by[p.id] = { id: p.id, name: p.name, rate: p.rate, base: 0, amount: 0 }; order.push(p.id); }
    by[p.id].base = R(by[p.id].base + p.base);
    by[p.id].amount = R(by[p.id].amount + p.amount);
  });
  return order.map((id) => by[id]);
}

// ── a discount on the whole sale (pos_discount), a service charge (a preset's) ───────────────────────────────────────────
// Lines {ids, rates, gross} brought together by their taxes: one entry per set of taxes, its gross added up.
function groupsOf(lines) {
  const by = {}, order = [];
  lines.forEach((l) => {
    const k = l.ids.slice().sort().join(',');
    if (!by[k]) { by[k] = { key: k, ids: l.ids, rates: l.rates, gross: 0 }; order.push(k); }
    by[k].gross = R(by[k].gross + l.gross);
  });
  return order.map((k) => by[k]);
}
// Lines added to a whole sale, one per set of taxes, so that every tax moves with the goods it is on: a discount (sign -1) or a service charge
// (sign 1). value: a percentage, or (type 'fixed') an amount with the taxes in it; a discount is never more than the sale.
function shareLines(groups, value, type, sign) {
  const line = (g, price) => ({ ids: g.ids, rates: g.rates, price: R(price) });
  const total = (l) => lineSums(l.price, 1, 0, l.rates).total;
  if (type !== 'fixed') return groups.map((g) => line(g, sign * g.gross * value / 100)).filter((l) => l.price);
  const all = R(groups.reduce((a, g) => a + lineSums(g.gross, 1, 0, g.rates).total, 0));
  if (!(all > 0) || !(value > 0)) return [];
  const amount = sign < 0 ? Math.min(value, all) : value;
  const out = groups.map((g) => line(g, sign * g.gross * amount / all));
  // what rounding left over goes to the largest of them
  const off = R(sign * amount - out.reduce((a, l) => a + total(l), 0));
  if (off) {
    const big = out.reduce((a, l) => (Math.abs(l.price) > Math.abs(a.price) ? l : a), out[0]);
    big.price = R(big.price + off / (1 + ((big.rates.all || 0) - (big.rates.included || 0)) / 100));
  }
  return out.filter((l) => l.price);
}
// A sale's discount line when goods come back: as much of it as the goods returned (gross) are of the goods sold with it (gross). The quantity
// is that share, in hundredths, and the price makes the amount exact. left: how much of the line has not been taken back yet; whole: whether
// everything that was left of the goods comes back.
function discountBack(price, sold, back, left, whole) {
  if (!sold || !back || !(left > 0)) return { qty: 0, price };
  if (whole && left >= 1) return { qty: -1, price };
  const share = Math.min(1, Math.abs(back) / Math.abs(sold));
  const qty = whole ? left : Math.max(0.01, Math.min(left, R(share)));
  return { qty: -qty, price: R(R(price * share) / qty) };
}

// ── combos (point_of_sale product_template_accounting.js getComboPrice) ──────────────────────────────────────────────────
// What one combo is made of. slots: its choices {id, base: the price of one more of it (the lowest of its products), free: how many are in the
// combo's price, items: [{id, extra}]}; picks: {choice: {item: quantity}}. Gives [{slot, item, base, extra, each, free}], what the combo's price
// covers first. The last piece that shares that price is one unit, so that it can take what the rounding of the others leaves.
function comboPieces(slots, picks) {
  const free = [], more = [];
  slots.forEach((s) => {
    let left = s.free;
    s.items.forEach((it) => {
      const qty = (picks[s.id] || {})[it.id] || 0, within = Math.min(qty, left);
      const piece = (each, isFree) => ({ slot: s.id, item: it.id, base: s.base, extra: it.extra, each, free: isFree });
      left -= within;
      if (within) free.push(piece(within, true));
      if (qty > within) more.push(piece(qty - within, false));
    });
  });
  const share = free.length ? free : more, last = share[share.length - 1];
  if (last && last.each > 1) { last.each -= 1; share.push({ ...last, each: 1 }); }
  return free.concat(more);
}
// Their unit prices: the combo's own price shared by what each choice is worth, then the item's extra price. A piece beyond the free ones costs
// the choice's price as well; where nothing is free, the combo's price is shared over those.
function comboPrices(price, pieces) {
  const some = pieces.some((p) => p.free), share = pieces.filter((p) => p.free === some), last = share[share.length - 1];
  const worth = share.reduce((a, p) => a + p.base * p.each, 0), count = share.reduce((a, p) => a + p.each, 0);
  let left = price;
  return pieces.map((p) => {
    let unit = p.free ? 0 : R(p.base);
    if (p.free === some) {
      const part = R(worth ? p.base * price / worth : price / count);
      left = R(left - part * p.each);
      unit += part + (p === last ? left : 0);
    }
    return R(unit + p.extra);
  });
}

// ── cash rounding (account.cash.rounding) ────────────────────────────────────────────────────────────────────────────────
// how: 'UP', 'DOWN' or 'HALF-UP' (Nearest). `toStep` treats both signs alike, `toStepBack` turns the way round for what goes back.
function step(x, size, how) {
  if (!x || !size) return x || 0;
  const q = Math.abs(x) / size;
  const n = how === 'UP' ? Math.ceil(q - 1e-7) : how === 'DOWN' ? Math.floor(q + 1e-7) : how === 'HALF-DOWN' ? Math.ceil(q - 0.5 - 1e-7) : Math.floor(q + 0.5 + 1e-7);
  return R((x < 0 ? -1 : 1) * n * size);
}
function back(how) { return how === 'UP' ? 'DOWN' : how === 'DOWN' ? 'UP' : 'HALF-DOWN'; }
function toStep(x, m) { return step(x, m.step, m.how); }
function toStepBack(x, m) { return step(x, m.step, x < 0 ? back(m.how) : m.how); }
// Where a payment stands (point_of_sale pos_order_accounting.js): total and pays signed as the order is (a refund below zero).
//   rounding  what the rounding adds to the total (10.02 paid with 10.00 in cash: -0.02), 0 until it is covered
//   left      still to pay, 0 once covered; change  what goes back; covered  whether the order can be closed
// m: null, or {step, how, cashOnly}. Rounding only cash: a card pays its exact share, and the cash rounds what is left.
function payState(total, pays, m) {
  const s = total < 0 ? -1 : 1;
  const paid = R(pays.reduce((a, p) => a + (p.amount || 0), 0));
  const rounds = !!m && (!m.cashOnly || pays.some((p) => p.isCash));
  const due = m && !m.cashOnly ? toStep(total, m) : total;
  const open = R(due - paid) * s;
  const left = open <= 0 ? 0 : rounds && toStepBack(open, m) === 0 ? 0 : open;
  const rest = R(total - paid) * s;
  const settled = rounds && (rest <= 0 || toStepBack(rest, m) === 0);
  const rounding = settled ? R(s * (toStepBack(rest, m) - rest)) : 0;
  let change = 0;
  if (open < 0) { const over = R(Math.abs(total) - Math.abs(paid) + s * rounding); change = -(m ? toStepBack(over, m) : over) + 0; }
  return { paid, due, left: R(left * s), rounding, change: R(change), covered: left === 0 };
}
// What a method is asked for when it is added: what is left, in cash rounded.
function askFor(total, pays, isCash, m) {
  const st = payState(total, pays, m);
  return isCash && m && m.cashOnly ? toStep(st.left, m) : st.left;
}

// ── prices (product.pricelist, as pricing_block.js works them out on order lines) ────────────────────────────────────────
// p: {id, tmplId, price, extra, cost, path: [its category, the one above, …]}; rules: {pricelist, compute: 'fixed'|'markup'|'discount',
// base: 'list'|'cost'|'other', basePl, fixed, pct (below zero for a surcharge), round, fee, minMargin, maxMargin, minQty, start, end,
// no, tmpl, variant, categ}. now: 'YYYY-MM-DD HH:MM:SS'. Gives {price, rule}; a price list that leads back to itself gives the sales price.
function roundTo(value, size) { if (!size || !value) return value; const n = Math.abs(value) / size; return (value < 0 ? -1 : 1) * Math.floor(n + 0.5 + 1e-9) * size; }
function ruleFor(listId, p, qty, rules, now) {
  const fits = rules.filter((r) => r.pricelist === listId && (!r.start || r.start <= now) && (!r.end || r.end >= now)
    && (!r.tmpl || r.tmpl === p.tmplId) && (!r.variant || r.variant === p.id) && (!r.categ || p.path.indexOf(r.categ) >= 0));
  const rank = (r) => (r.categ ? 2 : r.variant ? 0 : r.tmpl ? 1 : 3);
  // the variant, the product, the deepest category, everything; then the highest quantity, then the newest rule
  fits.sort((a, b) => rank(a) - rank(b) || (b.minQty || 0) - (a.minQty || 0)
    || (a.categ ? p.path.indexOf(a.categ) : 0) - (b.categ ? p.path.indexOf(b.categ) : 0) || (b.no || 0) - (a.no || 0));
  return fits.find((r) => !r.minQty || Math.abs(qty) >= r.minQty) || null;
}
function priceOf(listId, p, qty, rules, now, depth) {
  const rule = listId ? ruleFor(listId, p, qty, rules, now) : null;
  if (!rule) return { price: p.price, rule: null };
  if (rule.compute === 'fixed') return { price: rule.fixed + (rule.variant ? 0 : p.extra || 0), rule };
  let base = p.price;
  if (rule.base === 'cost') base = p.cost || 0;
  if (rule.base === 'other' && rule.basePl) {
    if ((depth || 0) >= 10) return { price: p.price, rule: null, loops: true };
    const other = priceOf(rule.basePl, p, qty, rules, now, (depth || 0) + 1);
    if (other.loops) return { price: p.price, rule: null, loops: true };
    base = other.price;
  }
  let price = base - base * (rule.pct || 0) / 100;
  if (rule.round) price = roundTo(price, rule.round);
  if (rule.fee) price += rule.fee;
  if (rule.minMargin) price = Math.max(price, base + rule.minMargin);
  if (rule.maxMargin) price = Math.min(price, base + rule.maxMargin);
  return { price, rule };
}

// Small helpers of the till's scripts (the register and the sales report): what a record's values hold, dates, waiting. compile.js joins this file in.

function json(v, otherwise) { try { const x = JSON.parse(v || 'null'); return x === null ? otherwise : x; } catch (e) { return otherwise; } }
function rel(v) { const a = Array.isArray(v) ? v : json(v, []); return Array.isArray(a) ? a : []; }
function ids(v) { return rel(v).map((x) => x.sid).filter(Boolean); }
function one(v) { return ids(v)[0] || ''; }
function keys(v) { if (!v) return []; if (Array.isArray(v)) return v; const a = json(v, null); return Array.isArray(a) ? a : [String(v)]; }
function filled(v) { return v !== undefined && v !== null && v !== ''; }
function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
function setOf(taxIds) { return (taxIds || []).slice().sort().join(','); }
function upFrom(id, up) { const out = []; let c = id; while (c && out.length < 20) { out.push(c); c = up[c]; } return out; }
function ctl(controlId, type, value) { return { controlId, type, value }; }
function picture(v) { const a = rel(v)[0] || {}; return a.viewUrl || a.previewUrl || a.original_file_full_path || a.DownloadUrl || ''; }
function kept(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
function keep(key, value) { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private window: nothing is kept */ } }
function pad2(n) { return String(n).padStart(2, '0'); }
function stamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
function initials(s) { return String(s || '?').replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); }
// a phone as contacts keep it, with the country's code: a number typed as it is dialled at home loses its leading 0
function phoneOf(v) {
  const n = String(v || '').replace(/[^0-9+]/g, '').replace(/^00/, '+');
  if (!n) return '';
  if (n[0] === '+') return n.replace(/^\+600+/, '+60');
  return /^60\d{8,}$/.test(n) ? '+' + n : '+60' + n.replace(/^0+/, '');
}
// a list with each entry's own entries right under it, in the order they had
function underParents(list, id, parent) {
  const own = (x) => list.filter((y) => y[parent] === x[id]), top = list.filter((x) => !x[parent] || !list.some((y) => y[id] === x[parent]));
  return [].concat(...top.map((x) => [x].concat(own(x))));
}
function pause(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function waitFor(fn, tries, ms) {
  for (let i = 0; i < tries; i++) { try { if (await fn()) return true; } catch (e) { /* asked again */ } await pause(ms || 1000); }
  return false;
}

// The till's sales report, of one session or of a period: Odoo's Sales Details (point_of_sale report_sale_details.py), with the cashiers added.
// Plain functions, no screen: `gatherSales` reads through the function it is given, `saleDetails` adds up, `detailsPage` writes the report for A4 and
// `detailsSlip` for the receipt printer. report.jsx shows the page, register.jsx prints the slip. Tried by details_check.js (node).

// what: {session: id} or {from, to, shops: [ids]}. read(worksheet, filters) gives every record that fits. Gives plain records for `saleDetails`.
async function gatherSales(read, names, what) {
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
      return { id: o.rowid, name: o[F.oName] || '', session: one(o[F.oSession]), shop: shopOf[one(o[F.oShop])] || '', cashier: { id: who.accountId || '', name: who.fullname || 'No cashier' }, paid: keys(o[F.oState])[0] !== K.oCancelled,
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
function saleDetails(d, cashier) {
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
function plainText(t) { return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function amount(x) { const s = Math.abs(x).toFixed(2).split('.'); return (R(x) < 0 ? '-' : '') + s[0].replace(/\B(?=(\d{3})+$)/g, ',') + '.' + s[1]; }
function pieces(q) { return String(Math.round(q * 1e4) / 1e4); }

// head: {title, session, period, shops, company: {name, address, registration, sst}, asOf, by, cashier}
function detailsPage(r, head) {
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
  const control = (s) => '<div class="keep"><p><b>' + t(s.name) + '</b> · ' + t(s.shop) + ' · opened ' + t(sayMoment(s.from)) + (s.by ? ' by ' + t(s.by) : '') + (s.state === 'closed' ? ', closed ' + t(sayMoment(s.to)) : s.state === 'closing' ? ', being closed' : ', still open') + '</p>'
    + table(['Payment method', 'Expected', 'Counted', 'Difference'], [].concat(...s.rows.map((m) => [row(['<td>' + t(m.name) + '</td>', num2(m.expected), num2(m.counted), num2(m.gap)], 'b')].concat(m.moves.map((v) => row(['<td class="in">' + t(v.name) + '</td>', num2(v.amount), '<td></td>', '<td></td>']))))))
    + (s.openNote ? '<p><b>Opening of session note:</b><br>' + t(s.openNote).replace(/\n/g, '<br>') + '</p>' : '') + (s.note ? '<p><b>End of session note:</b><br>' + t(s.note).replace(/\n/g, '<br>') + '</p>' : '') + '</div>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + t([head.title, head.session || head.period].filter(Boolean).join(' ')) + '</title><style>'
    + '@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:12px/1.45 Arial,Helvetica,sans-serif;color:#212529;margin:0;padding:18px;background:#fff}@media print{body{padding:0}}'
    + 'header{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #714B67;padding-bottom:10px}header .who{font-size:11px;white-space:pre-line;max-width:40%}h1{font-size:20px;margin:0}header .what{text-align:right}'
    + 'h2{font-size:13px;background:#e9ecef;padding:5px 8px;margin:18px 0 4px;break-after:avoid}table{width:100%;border-collapse:collapse}th{text-align:left;font-size:10.5px;color:#6c757d;border-bottom:1px solid #adb5bd;padding:3px 8px}'
    + 'td{padding:3px 8px;border-bottom:1px solid #eceff1;vertical-align:top}tr{break-inside:avoid}.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.in{padding-left:24px}.s{color:#6c757d;font-size:10.5px}'
    + '.b td{font-weight:bold}.sum td{font-weight:bold;border-top:1px solid #212529;border-bottom:none}.half{width:60%}.keep{break-inside:avoid;margin-bottom:10px}p{margin:6px 8px}.warn{background:#fff3cd;padding:8px;margin:12px 0 0}</style></head><body>'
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
function detailsSlip(r, head) {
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
function printPage(html) {
  const doc = window.document, f = doc.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.onload = () => { setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 200); };
  f.srcdoc = html;
  doc.body.appendChild(f);
}
