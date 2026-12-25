// Pieces of the Point of Sale's pages: the lines of an order with what belongs under them, payments by method, a customer's purchases, the receipt.
import React, { useEffect, useRef, useState } from 'react';
import Icon from '../../ui/Icon.js';
import { Badge, Bone, Dialog, Problem, Spin, cx, useDeck } from '../../ui/kit.js';
import { record, related, search, searchAll, useLoad } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { choices, date, datetime, has, linkCount, links, money, num, number, people, text } from '../../hap/format.js';
import { F as N, pieces, plainText as t, printPage } from './posDetails.js';
import { R } from '../register/till/sums.js';

export const CSS = `.pos-t{width:100%;border-collapse:collapse}.pos-t th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;font-weight:600;font-size:13px;color:var(--head)}.pos-t td{padding:6px 8px;border-bottom:1px solid var(--g200);vertical-align:top}.pos-t .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.pos-t small{display:block;color:var(--muted);font-size:12.5px}
.pos-t tr.in td:first-child{padding-left:26px;color:var(--g700)}.pos-t tr.sum td{font-weight:600;border-top:1px solid var(--g400);border-bottom:0}.pos-t tr.press{cursor:pointer}.pos-t tr.press:hover td{background:var(--g100)}.pos-t tr.sub td{color:var(--muted);font-size:13px;border-bottom:0;padding-top:2px;padding-bottom:2px}.pos-t tr.sub td:first-child{padding-left:22px}
td.pos-what{min-width:150px}td.pos-what small{display:block;color:var(--muted);font-size:12.5px}tr.in td.pos-what{padding-left:34px}.pos-half{max-width:460px;margin-bottom:18px}.pos-facts{display:flex;flex-wrap:wrap;gap:8px 34px;margin:2px 0 14px}.pos-facts div{display:grid}.pos-facts span{color:var(--muted);font-size:13px}.pos-facts b{font-size:19px;font-weight:600;color:var(--head)}.pos-paper{display:block;width:100%;height:min(64vh,620px);border:1px solid var(--line);background:#fff}
.late.late{color:var(--danger)}.good.good{color:var(--success)}`;
export const Money = ({ v, sign }) => <span className="dk-money">{sign && num(v) > 0 ? '+' : ''}{money(v)}</span>;
// value of a row by the name of its field
export const at = (s, r, n) => { const c = field(s, n); return c ? r[c.id] : ''; };
export const say = (s, r, n) => { const c = field(s, n); return c ? text(c, r[c.id]) : ''; };
export const linkOf = (s, r, n) => links(at(s, r, n))[0] || null;

// ---------- the lines of an order ----------
const LINE = ['Line ID', 'Product', 'Quantity', 'Unit Price', 'Discount (%)', 'Tax', 'Taxes', 'Tax rate as sold (%)', 'Subtotal (Tax Excl.)', 'Total (Tax Incl.)', 'Note', 'Customer Note', 'Combo Parent Line', 'Pack Operation Lots', 'Place on the order'];
export async function linesOf(schema, row) {
  const s = await getSchema('POS Order Lines'); const c = field(schema, 'POS Order Lines'); const r = await related(schema.id, row.rowid, c.id, { target: s, need: LINE.map((n) => (field(s, n) || {}).id).filter(Boolean) });
  const rows = r.rows.slice().sort((a, b) => num(at(s, a, 'Place on the order')) - num(at(s, b, 'Place on the order')) || String(at(s, a, 'Line ID')).localeCompare(String(at(s, b, 'Line ID')), undefined, { numeric: true })); const lots = {};
  if (rows.some((x) => linkCount(at(s, x, 'Pack Operation Lots')))) {
    const l = await getSchema('Pack Operation Lots').catch(() => null); const got = l && await searchAll({ ws: 'Pack Operation Lots', domain: [['POS Order Line', 'in', rows.map((x) => x.rowid)]], fields: ['Lot/Serial Number', 'POS Order Line', 'Quantity'] }).catch(() => null);
    ((got || {}).rows || []).forEach((x) => { const to = linkOf(l, x, 'POS Order Line'); if (to) (lots[to.id] = lots[to.id] || []).push(say(l, x, 'Lot/Serial Number')); });
  }
  return rows.map((x) => { const p = linkOf(s, x, 'Product'); const many = links(at(s, x, 'Taxes')); const tax = many.length ? many.map((y) => y.name).join(', ') : (linkOf(s, x, 'Tax') || {}).name || ''; return { id: x.rowid, product: p, name: (p && p.name) || 'Product', qty: num(at(s, x, 'Quantity')), price: num(at(s, x, 'Unit Price')), disc: num(at(s, x, 'Discount (%)')), tax, sub: num(at(s, x, 'Subtotal (Tax Excl.)')), total: num(at(s, x, 'Total (Tax Incl.)')), notes: [say(s, x, 'Note'), say(s, x, 'Customer Note')].filter(Boolean), inside: linkCount(at(s, x, 'Combo Parent Line')) > 0, lots: lots[x.rowid] || [] }; });
}
export function OrderLines({ schema, row }) {
  const { openRecord } = useDeck(); const got = useLoad(() => linesOf(schema, row), ['pos-lines', row.rowid, row.utime]);
  if (got.error) return <Problem error={got.error} onRetry={got.reload} />; if (!got.data) return <div className="dk-lines-b">{[1, 2, 3].map((i) => <div key={i}><Bone w="30%" /><Bone w="14%" /><Bone w="12%" /></div>)}</div>;
  const l = got.data; const cut = l.some((x) => x.disc);
  return (
    <div className="dk-lines"><style>{CSS}</style><table className="dk-list"><thead><tr><th>Product</th><th className="num">Quantity</th><th className="num">Unit Price</th>{cut && <th className="num">Disc.%</th>}<th>Taxes</th><th className="num">Tax excl.</th><th className="num">Tax incl.</th></tr></thead>
      <tbody>{l.map((x) => (
        <tr key={x.id} className={cx(x.inside && 'in')}><td className="pos-what">{x.product ? <button type="button" className="dk-link" onClick={() => openRecord('Product Variants', x.product.id, x.name)}>{x.name}</button> : x.name}{x.lots.length > 0 && <small>Lot/Serial Number: {x.lots.join(', ')}</small>}{x.notes.map((n) => <small key={n}>{n}</small>)}</td>
          <td className="num">{number(x.qty, 3)}</td><td className="num"><Money v={x.price} /></td>{cut && <td className="num">{x.disc ? `${number(x.disc, 2)}%` : ''}</td>}<td style={{ whiteSpace: 'nowrap' }}>{x.tax}</td><td className="num"><Money v={x.sub} /></td><td className="num"><Money v={x.total} /></td></tr>))}
        {!l.length && <tr><td colSpan={7} className="muted">No product on this order.</td></tr>}</tbody></table></div>);
}

// ---------- what each method took in a session ----------
export function ByMethod({ schema, row }) {
  const { openAction } = useDeck(); const got = useLoad(async () => { const s = await getSchema('POS Payments'); const by = {}; (await searchAll({ ws: 'POS Payments', domain: [['Session', '=', row.rowid]], fields: ['Payment Method', 'Amount'] })).rows.forEach((r) => { const m = linkOf(s, r, 'Payment Method') || { id: '', name: 'Other' }; by[m.id] = by[m.id] || { ...m, n: 0, sum: 0 }; by[m.id].n += 1; by[m.id].sum += num(at(s, r, 'Amount')); }); return Object.values(by).sort((a, b) => b.sum - a.sum); }, ['pos-methods', row.rowid, row.utime]);
  const list = got.data; const change = num(at(schema, row, 'Change Given')); if (!list || !list.length) return null;
  return (
    <div className="pos-half"><style>{CSS}</style><table className="pos-t"><thead><tr><th>Payment Method</th><th className="n">Payments</th><th className="n">Amount</th></tr></thead>
      <tbody>{list.map((m) => <tr key={m.id} className="press" onClick={() => openAction('pos.payments', { title: `${text(schema.titleField, row[schema.titleField.id])}: ${m.name}`, only: true, domain: [['Session', '=', row.rowid], ['Payment Method', '=', m.id]] })}><td>{m.name}</td><td className="n">{m.n}</td><td className="n"><Money v={m.sum} /></td></tr>)}
        {change > 0 && <tr><td>Change given, in cash</td><td /><td className="n"><Money v={-change} /></td></tr>}<tr className="sum"><td>Total</td><td className="n">{list.reduce((a, m) => a + m.n, 0)}</td><td className="n"><Money v={list.reduce((a, m) => a + m.sum, 0) - change} /></td></tr></tbody></table></div>);
}

// ---------- what a customer bought at the till ----------
const TONE = { New: 'info', Paid: 'success', Posted: 'success', Cancelled: 'muted' };
export function Customer({ row }) {
  const { openAction, openRecord } = useDeck();
  const got = useLoad(async () => { const s = await getSchema('POS Orders'); const r = await searchAll({ ws: 'POS Orders', domain: [['Customer', '=', row.rowid], ['Status', '!=', 'Cancelled']], sort: [{ f: 'Order Date', desc: true }], fields: ['Order Reference', 'Order Date', 'Point of Sale', 'Status', 'Total', 'Refund Of'] }); return { s, rows: r.rows }; }, ['pos-customer', row.rowid]);
  if (got.error) return <Problem error={got.error} />; if (!got.data) return <Bone h={80} />; const { s, rows } = got.data; if (!rows.length) return <p className="muted">Nothing bought at a till yet.</p>;
  const sales = rows.filter((r) => num(at(s, r, 'Total')) > 0 && !linkOf(s, r, 'Refund Of')); const all = () => openAction('pos.orders', { title: 'PoS Orders', only: true, domain: [['Customer', '=', row.rowid], ['Status', '!=', 'Cancelled']] });
  return (
    <div><style>{CSS}</style><div className="pos-facts"><div><span>Sales</span><b>{sales.length}</b></div><div><span>Net spent</span><b><Money v={rows.reduce((a, r) => a + num(at(s, r, 'Total')), 0)} /></b></div><div><span>Last visit</span><b>{sales[0] ? date(at(s, sales[0], 'Order Date')) : '—'}</b></div></div>
      <table className="pos-t"><thead><tr><th>Order</th><th>Date</th><th>Point of Sale</th><th>Status</th><th className="n">Total</th></tr></thead>
        <tbody>{rows.slice(0, 15).map((r) => { const o = choices(field(s, 'Status'), at(s, r, 'Status'))[0]; return <tr key={r.rowid} className="press" onClick={() => openRecord('POS Orders', r.rowid, say(s, r, 'Order Reference'), { action: 'pos.orders' })}><td>{say(s, r, 'Order Reference')}</td><td>{datetime(at(s, r, 'Order Date'))}</td><td>{say(s, r, 'Point of Sale')}</td><td>{o && <Badge tone={TONE[o.value]}>{o.value}</Badge>}</td><td className="n"><Money v={at(s, r, 'Total')} /></td></tr>; })}</tbody></table>
      {rows.length > 15 && <button type="button" className="dk-link" onClick={all}>All {rows.length} orders</button>}</div>);
}

// ---------- the receipt, on the screen as on the paper ----------
async function receiptOf(schema, row) {
  const shop = linkOf(schema, row, 'Point of Sale'); const sp = await getSchema('POS Payments'); const pc = field(schema, 'POS Payments'); const need = ['Payment Method', 'Amount', 'Payment Date'].map((n) => field(sp, n).id);
  const [lines, pays, cfg, sc] = await Promise.all([linesOf(schema, row), related(schema.id, row.rowid, pc.id, { target: sp, need }), shop ? record('POS Configs', shop.id).catch(() => null) : null, getSchema('POS Configs').catch(() => null)]);
  const co = linkOf(schema, row, 'Company') || (cfg && sc && linkOf(sc, cfg, 'Company')); const company = co ? await record('Companies', co.id).catch(() => null) : null; const g = (n) => num(at(schema, row, n)); const c = company || {};
  const two = (a, b, k) => `<div class="l${k ? ' ' + k : ''}"><span>${t(a)}</span><span>${t(b)}</span></div>`; const cash = (v) => number(v, 2); const who = people(at(schema, row, 'Cashier'))[0]; const refund = linkOf(schema, row, 'Refund Of'); const many = (v) => t(v).replace(/\n/g, '<br>');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${t(say(schema, row, 'Order Reference'))}</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.4 Arial,Helvetica,sans-serif;width:72mm;margin:0 auto;padding:10px 0;color:#000}@media print{body{padding:0}}.l{display:flex;justify-content:space-between;gap:8px}.l span:last-child{white-space:nowrap}.b{font-weight:bold}.big{font-weight:bold;font-size:15px}.in{padding-left:10px;color:#333}.c{text-align:center}hr{border:none;border-top:1px dashed #000;margin:7px 0}</style></head><body>`
    + `<div class="c"><div class="big">${t(c[N.coName] || (shop && shop.name) || '')}</div>${[c[N.coAddress], c[N.coRegistration], c[N.coSst] && c[N.coSst] !== 'NA' ? 'SST ' + c[N.coSst] : ''].filter(Boolean).map((x) => `<div>${many(x)}</div>`).join('')}${cfg && sc && say(sc, cfg, 'Receipt Header') ? `<div>${many(say(sc, cfg, 'Receipt Header'))}</div>` : ''}</div><hr>`
    + two(refund ? 'Refund' : 'Order', say(schema, row, 'Order Reference'), 'b') + (refund ? two('Refund of', refund.name) : '') + two('Date', datetime(at(schema, row, 'Order Date'))) + (shop ? two('Point of Sale', shop.name) : '') + (who ? two('Served by', who.name) : '') + (linkOf(schema, row, 'Customer') ? two('Customer', linkOf(schema, row, 'Customer').name) : '') + '<hr>'
    + lines.map((x) => `<div${x.inside ? ' class="in"' : ''}>${two(x.name, cash(R(x.price * x.qty * (1 - x.disc / 100))), x.inside ? '' : 'b')}${x.qty !== 1 || x.disc ? `<div class="in">${t(pieces(x.qty))} x ${t(cash(x.price))}${x.disc ? `, ${t(pieces(x.disc))}% off` : ''}</div>` : ''}${x.lots.length ? `<div class="in">SN/Lot: ${t(x.lots.join(', '))}</div>` : ''}${x.notes.map((n) => `<div class="in">${t(n)}</div>`).join('')}</div>`).join('') + '<hr>'
    + two('Untaxed', cash(g('Untaxed Amount'))) + two('Taxes', cash(g('Taxes'))) + two('Total (RM)', cash(g('Total')), 'big') + (g('Rounding') ? two('Rounding', cash(g('Rounding'))) + two('To pay', cash(g('Total') + g('Rounding')), 'b') : '')
    + pays.rows.map((p) => two((linkOf(sp, p, 'Payment Method') || {}).name || 'Payment', cash(at(sp, p, 'Amount')))).join('') + (g('Change Given') > 0 ? two('Change', cash(g('Change Given'))) : '') + (Math.abs(g('Balance Due')) >= 0.005 ? two('Still due', cash(g('Balance Due')), 'b') : '')
    + `${has(at(schema, row, 'Customer Note')) ? `<hr><div>${many(at(schema, row, 'Customer Note'))}</div>` : ''}${say(schema, row, 'Ticket Code') ? `<hr><div class="c">Receipt code: <b>${t(say(schema, row, 'Ticket Code'))}</b></div>` : ''}${cfg && sc && say(sc, cfg, 'Receipt Footer') ? `<div class="c">${many(say(sc, cfg, 'Receipt Footer'))}</div>` : ''}</body></html>`;
}
export function Receipt({ schema, row, title, onClose }) {
  const got = useLoad(() => receiptOf(schema, row), ['pos-receipt', row.rowid, row.utime], { live: false });
  return (
    <Dialog title={`Receipt ${title}`} onClose={onClose} footer={<><button type="button" className="dk-btn primary" disabled={!got.data} onClick={() => printPage(got.data)}><Icon name="print" size={14} /> Print</button><button type="button" className="dk-btn" onClick={onClose}>Close</button></>}>
      <style>{CSS}</style>{got.error ? <Problem error={got.error} onRetry={got.reload} /> : got.data ? <iframe className="pos-paper" title="Receipt" srcDoc={got.data} /> : <p><Spin /></p>}
    </Dialog>);
}

// ---------- choose a record by typing its name ----------
export function Pick({ label, ws, domain, value, onPick, optional, placeholder = 'Search...' }) {
  const [word, setWord] = useState(''); const [open, setOpen] = useState(false); const box = useRef(null);
  const got = useLoad(async () => { const s = await getSchema(ws); const r = await search({ ws, q: word, domain, size: 12 }); return r.rows.map((x) => ({ id: x.rowid, name: text(s.titleField, x[s.titleField.id]) || 'Unnamed' })); }, ['pick', ws, word, domain], { on: open, live: false });
  useEffect(() => { if (!open) return undefined; const f = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [open]);
  const take = (x) => { onPick(x); setWord(''); setOpen(false); };
  return (
    <div className="pos-pick" ref={box}><label>{label}<span><input className="dk-in" value={open ? word : value ? value.name : ''} placeholder={placeholder} onFocus={() => setOpen(true)} onChange={(e) => { setWord(e.target.value); setOpen(true); }} onKeyDown={(e) => { if (e.key === 'Enter' && got.data && got.data[0]) take(got.data[0]); else if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }} />
      {value && optional && !open && <button type="button" className="dk-btn ghost icon" title="Clear" onClick={() => take(null)}><Icon name="x" size={13} /></button>}</span></label>
      {open && <div className="pos-found">{got.error ? <p className="late">{got.error.message}</p> : !got.data ? <p><Spin size={14} /></p> : got.data.length ? got.data.map((x) => <button type="button" key={x.id} onMouseDown={(e) => { e.preventDefault(); take(x); }}>{x.name}</button>) : <p className="muted">Nothing found.</p>}</div>}</div>);
}
