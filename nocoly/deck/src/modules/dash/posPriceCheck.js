// Price check: what a product costs on a price list, for a quantity, and by which rule. The sums are the till's own (register/till/sums.js), so the
// answer is the price the cashier sees.
import React, { useState } from 'react';
import { Problem, Spin, useDeck } from '../../ui/kit.js';
import { useKept } from '../../engine/search.js';
import { record, searchAll, useLoad } from '../../hap/rows.js';
import { getSchema } from '../../hap/schema.js';
import { money, nowIso, num, number } from '../../hap/format.js';
import { pieces } from './posDetails.js';
import { R, priceOf, ruleFor } from '../register/till/sums.js';
import { CSS as BASE, Pick, at, linkOf, say } from './posParts.js';

const CSS = `${BASE}.pos-check{padding:16px;display:grid;grid-template-columns:minmax(280px,420px) minmax(280px,560px);gap:16px;align-items:start;overflow:auto}@media(max-width:900px){.pos-check{grid-template-columns:1fr}}.pos-card2{padding:16px;background:var(--view);border:1px solid var(--line);border-radius:var(--radius);display:grid;gap:14px}.pos-pick{position:relative}.pos-pick label,.pos-check label{display:grid;gap:4px;font-weight:500}.pos-pick label>span{display:flex;gap:4px;font-weight:400}.pos-found{position:absolute;z-index:5;left:0;right:0;top:100%;max-height:300px;overflow:auto;background:var(--view);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow)}.pos-found p{padding:8px 12px}.pos-found button{display:block;width:100%;padding:6px 12px;text-align:left;border:0;background:none;font:inherit;color:var(--text);cursor:pointer}.pos-found button:hover{background:rgba(0,0,0,.06)}
.pos-price{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.pos-price b{font-size:30px;font-weight:600;color:var(--head)}.pos-price s{color:var(--muted)}.pos-why{margin:0;padding-left:18px;display:grid;gap:4px}`;
const KIND = { Discount: 'discount', Surcharge: 'markup', 'Fixed Price': 'fixed' }; const BASIS = { 'Sales Price': 'list', Cost: 'cost', 'Other Pricelist': 'other' };
const RULE = ['Pricelist', 'Apply', 'Fixed Price', 'Discount', 'Surcharge', 'Based on', 'Other Pricelist', 'Round off to', 'Extra Fee', 'Min. Margin', 'Max. Margin', 'Category', 'Product', 'Variant', 'Min. Quantity', 'Start Date', 'End Date', 'Rule No.'];
const moment = (v, end) => (!v ? '' : v.length > 16 ? v.slice(0, 19) : v.length > 10 ? v + (end ? ':59' : ':00') : v + (end ? ' 23:59:59' : ' 00:00:00')); // as the till
async function rules() { // every rule as the till reads it
  const s = await getSchema('Price Rules'); const r = await searchAll({ ws: 'Price Rules', fields: RULE }); const l = (x, n) => (linkOf(s, x, n) || {}).id || ''; const v = (x, n) => num(at(s, x, n)); const names = {};
  const list = r.rows.map((x) => { const pl = linkOf(s, x, 'Pricelist'); if (pl) names[pl.id] = pl.name; const kind = KIND[say(s, x, 'Apply')] || 'discount'; return { id: x.rowid, pricelist: l(x, 'Pricelist'), compute: kind, base: BASIS[say(s, x, 'Based on')] || 'list', basePl: l(x, 'Other Pricelist'), fixed: v(x, 'Fixed Price'), pct: R(kind === 'markup' ? -v(x, 'Surcharge') : v(x, 'Discount')), round: v(x, 'Round off to'), fee: v(x, 'Extra Fee'), minMargin: v(x, 'Min. Margin'), maxMargin: v(x, 'Max. Margin'), minQty: v(x, 'Min. Quantity'), start: moment(at(s, x, 'Start Date')), end: moment(at(s, x, 'End Date'), true), no: v(x, 'Rule No.'), tmpl: l(x, 'Product'), variant: l(x, 'Variant'), categ: l(x, 'Category'), categName: (linkOf(s, x, 'Category') || {}).name || '' }; });
  return { list, names };
}
async function product(id) {
  const [sv, st, sc] = await Promise.all(['Product Variants', 'Products', 'Product Categories'].map(getSchema)); const v = await record(sv.id, id); const tl = linkOf(sv, v, 'Product'); const p = tl ? await record(st.id, tl.id) : null;
  const cats = (await searchAll({ ws: sc.id, fields: ['Parent Category'], cap: 2000 })).rows; const up = Object.fromEntries(cats.map((c) => [c.rowid, (linkOf(sc, c, 'Parent Category') || {}).id])); const path = []; let c = p && (linkOf(st, p, 'Category') || {}).id; while (c && path.length < 20 && !path.includes(c)) { path.push(c); c = up[c]; }
  const own = at(sv, v, 'Sales Price'); return { id, tmplId: tl ? tl.id : '', price: own !== '' && own !== undefined && own !== null ? num(own) : p ? num(at(st, p, 'Sales Price')) : 0, extra: num(at(sv, v, 'Variant Price Extra')), cost: num(at(sv, v, 'Cost')) || (p ? num(at(st, p, 'Cost')) : 0), path };
}
const whom = (r) => (r.variant ? 'this variant' : r.tmpl ? 'this product' : r.categ ? `the category ${r.categName}` : 'all products');
export default function PriceCheck() {
  const { stack, openAction } = useDeck(); const { mem } = stack[stack.length - 1]; const [q, setQ] = useKept(mem, 'check', { variant: null, customer: null, list: null, qty: '1' }); const [note, setNote] = useState('');
  const customer = async (c) => { setQ((o) => ({ ...o, customer: c })); setNote(''); if (!c) return; try { const s = await getSchema('Contacts'); const l = linkOf(s, await record(s.id, c.id), 'Pricelist'); if (l) setQ((o) => ({ ...o, list: l })); else setNote(`${c.name} has no pricelist.`); } catch (e) { setNote(e.message); } };
  const got = useLoad(async () => {
    const [p, r] = await Promise.all([product(q.variant.id), rules()]); const qty = num(q.qty) || 1; const now = nowIso(); const out = priceOf(q.list ? q.list.id : '', p, qty, r.list, now); const why = []; let at1 = q.list && q.list.id; const seen = new Set();
    while (at1 && !seen.has(at1)) { seen.add(at1); const x = ruleFor(at1, p, qty, r.list, now); if (!x) { why.push(`${r.names[at1] || (q.list && q.list.name)}: no rule fits, so the sales price of ${money(p.price)} counts.`); break; } why.push(`${r.names[at1] || q.list.name}: rule for ${whom(x)}${x.minQty ? `, from ${pieces(x.minQty)} pieces` : ''}: ${x.compute === 'fixed' ? `fixed price ${money(x.fixed)}` : `${pieces(Math.abs(x.pct))}% ${x.pct < 0 ? 'on top of' : 'off'} ${x.base === 'cost' ? `the cost of ${money(p.cost)}` : x.base === 'other' ? `the price on ${r.names[x.basePl] || 'another pricelist'}` : `the sales price of ${money(p.price)}`}${x.round ? `, rounded to ${number(x.round, 4)}` : ''}${x.fee ? `, plus ${money(x.fee)}` : ''}`}.`); at1 = x.compute !== 'fixed' && x.base === 'other' ? x.basePl : ''; }
    return { list: p.price, price: out.price, why: why.length ? why : ['No pricelist: the sales price counts.'], loops: out.loops, qty };
  }, ['pos-price', q.variant && q.variant.id, q.list && q.list.id, q.qty], { on: !!q.variant, live: false }); const r = q.variant && got.data;
  return (
    <div className="pos-check"><style>{CSS}</style>
      <section className="pos-card2"><Pick label="Product" ws="Product Variants" domain={[['Active', '=', true]]} value={q.variant} onPick={(x) => setQ({ ...q, variant: x })} placeholder="Name, reference or barcode" /><Pick label="Customer" ws="Contacts" domain={[['Active', '=', true]]} value={q.customer} onPick={customer} optional placeholder="Takes the customer's pricelist" /><Pick label="Pricelist" ws="Pricelists" domain={[['Active', '=', true]]} value={q.list} onPick={(x) => setQ({ ...q, list: x })} optional placeholder="None: the sales price" />
        {note && <p className="muted">{note}</p>}<label>Quantity<input className="dk-in" style={{ width: 120 }} inputMode="decimal" value={q.qty} onChange={(e) => setQ({ ...q, qty: e.target.value.replace(/[^0-9.]/g, '') })} /></label></section>
      <section className="pos-card2">{!q.variant ? <p className="muted">Choose a product to see its price at the till.</p> : got.error ? <Problem error={got.error} onRetry={got.reload} /> : !r || got.loading ? <p><Spin /></p> : (<>
        <div className="pos-price"><b>{money(r.price)}</b>{Math.abs(r.price - r.list) >= 0.005 && <s>{money(r.list)}</s>}<span className="muted">for one piece, before tax{r.qty !== 1 ? `, when ${pieces(r.qty)} are bought: ${money(r.price * r.qty)} together` : ''}</span></div>
        {r.loops && <div className="dk-alert warning">These pricelists lead back to each other, so the sales price counts.</div>}<ul className="pos-why">{r.why.map((x) => <li key={x}>{x}</li>)}</ul>
        {q.list && <button type="button" className="dk-link" onClick={() => openAction('pos.priceRules', { title: `${q.list.name}: Rules`, only: true, domain: [['Pricelist', '=', q.list.id]] })}>All rules of {q.list.name}</button>}</>)}</section>
    </div>);
}
