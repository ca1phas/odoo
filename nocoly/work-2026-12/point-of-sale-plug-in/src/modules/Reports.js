// Reports: sales for a date range and shop - headline figures, sales by hour,
// payment methods, cashiers, sessions, products and categories. Printable.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, fullRows, relationFull } from '../hap';
import { rel, keysOf } from '../lib/fields';
import { Btn, Spinner, ErrorBox } from '../ui/kit';
import { WS } from './ids';
import { OF, LF, PF, OK, num, r2, money, dateFilter, RANGES, day } from './orderShared';
import { PRODUCTS, VARIANTS } from './Catalog';

const SES_CONFIG = '6ad9aacb8b55cec05721f233';
const CFG_NAME = '6ad9aab2fe0c0b51fb8e2607';

export default function Reports() {
  const [range, setRange] = useState('today');
  const [from, setFrom] = useState(day(new Date()));
  const [to, setTo] = useState(day(new Date()));
  const [shop, setShop] = useState('');
  const [shops, setShops] = useState([]);
  const [data, setData] = useState({ loading: true, error: '' });
  const [tick, setTick] = useState(0);

  useEffect(() => { getSchema(WS.configs).then((s) => listRows({ worksheetId: WS.configs, viewId: s.viewId, pageSize: 100 })).then((r) => setShops(r.rows.map((c) => ({ id: c.rowid, name: c[CFG_NAME] })))).catch(() => {}); }, []);
  useEffect(() => { const rg = RANGES.find((r) => r.key === range); if (rg && rg.from) { setFrom(rg.from()); setTo(rg.to()); } }, [range]);

  useEffect(() => {
    let live = true;
    (async () => {
      setData((d) => ({ ...d, loading: true, error: '' }));
      try {
        const [os, ps] = await Promise.all([getSchema(WS.orders), getSchema(WS.payments)]);
        const fc = range === 'all' ? [] : [dateFilter(OF.date, from, to)];
        const orders = (await fullRows(WS.orders, (await listRows({ worksheetId: WS.orders, viewId: os.viewId, filterControls: fc, pageSize: 1000 })).rows))
          .filter((o) => [OK.paid, OK.posted].includes(keysOf(o[OF.state])[0]));
        // Shop = the session's POS config.
        const sesIds = Array.from(new Set(orders.map((o) => (rel(o[OF.session])[0] || {}).sid).filter(Boolean)));
        const sessions = await fullRows(WS.sessions, sesIds.map((id) => ({ rowid: id })));
        const sesCfg = Object.fromEntries(sessions.map((s) => [s.rowid, (rel(s[SES_CONFIG])[0] || {}).sid || '']));
        const inShop = (o) => !shop || sesCfg[(rel(o[OF.session])[0] || {}).sid] === shop;
        const sel = orders.filter(inShop);
        const selIds = new Set(sel.map((o) => o.rowid));
        const pfc = range === 'all' ? [] : [dateFilter(PF.date, from, to)];
        const pays = (await fullRows(WS.payments, (await listRows({ worksheetId: WS.payments, viewId: ps.viewId, filterControls: pfc, pageSize: 1000 })).rows))
          .filter((p) => selIds.has((rel(p[PF.order])[0] || {}).sid));
        const lines = [];
        for (let i = 0; i < sel.length; i += 6) lines.push(...(await Promise.all(sel.slice(i, i + 6).map((o) => relationFull(WS.orders, OF.lines, o.rowid, WS.orderLines).catch(() => [])))).flat());
        // Variant -> category name, through the product template.
        const [vs, prs] = await Promise.all([getSchema(VARIANTS), getSchema(PRODUCTS)]);
        const [variants, products] = await Promise.all([listRows({ worksheetId: VARIANTS, viewId: vs.viewId, pageSize: 1000 }), listRows({ worksheetId: PRODUCTS, viewId: prs.viewId, pageSize: 1000 })]);
        const prodFull = await fullRows(PRODUCTS, products.rows);
        const varFull = await fullRows(VARIANTS, variants.rows.filter((v) => lines.some((l) => (rel(l[LF.product])[0] || {}).sid === v.rowid)));
        const catOfTmpl = Object.fromEntries(prodFull.map((p) => [p.rowid, String((rel(p['6aaa612ee43d174ab374a1e5'])[0] || {}).name || 'Uncategorised').split('/').pop().trim()]));
        const catOfVar = Object.fromEntries(varFull.map((v) => [v.rowid, catOfTmpl[(rel(v['6aa90c7d4a22ad87b728e9f0'])[0] || {}).sid] || 'Uncategorised']));
        if (live) setData({ loading: false, error: '', orders: sel, pays, lines, catOfVar });
      } catch (e) { if (live) setData({ loading: false, error: e.message || String(e) }); }
    })();
    return () => { live = false; };
  }, [from, to, shop, range, tick]);

  const chip = (k, l) => <button key={k} onClick={() => setRange(k)} className={'px-3 py-1 rounded-full text-sm border ' + (range === k ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white border-slate-300')}>{l}</button>;
  const header = (
    <div className="px-5 pt-4 pb-3 flex items-center gap-2 flex-wrap print:hidden">
      <div className="mr-auto"><div className="text-lg font-semibold">Reports</div><div className="text-xs text-slate-500">Paid and posted orders; refunds count against sales</div></div>
      {RANGES.map((r) => chip(r.key, r.label))}{chip('custom', 'Custom')}
      {range === 'custom' && <><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border rounded-lg px-2 py-1 text-sm" /><span className="text-slate-400">to</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border rounded-lg px-2 py-1 text-sm" /></>}
      <select value={shop} onChange={(e) => setShop(e.target.value)} className="border rounded-lg px-2 py-1.5 text-sm bg-white"><option value="">All shops</option>{shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <Btn onClick={() => setTick((t) => t + 1)} title="Reload">⟳</Btn>
      <Btn onClick={() => window.print()}>🖨 Print</Btn>
    </div>);
  if (data.loading && !data.orders) return <div className="h-full flex flex-col">{header}<Spinner text="Crunching sales…" /></div>;
  if (data.error) return <div className="h-full flex flex-col">{header}<ErrorBox error={data.error} onRetry={() => setTick((t) => t + 1)} /></div>;

  const { orders, pays, lines, catOfVar } = data;
  const sales = orders.filter((o) => num(o[OF.total]) > 0), refunds = orders.filter((o) => num(o[OF.total]) < 0);
  const gross = r2(sales.reduce((a, o) => a + num(o[OF.total]), 0));
  const refundAmt = r2(refunds.reduce((a, o) => a + num(o[OF.total]), 0));
  const net = r2(gross + refundAmt);
  const tax = r2(orders.reduce((a, o) => a + num(o[OF.tax]), 0));
  const avg = sales.length ? r2(gross / sales.length) : 0;
  const group = (items, keyFn, valFn) => { const m = {}; items.forEach((x) => { const k = keyFn(x); m[k] = r2((m[k] || 0) + valFn(x)); }); return Object.entries(m).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); };
  const byMethod = group(pays, (p) => (rel(p[PF.method])[0] || {}).name || 'Other', (p) => num(p[PF.amount]));
  const change = r2(orders.reduce((a, o) => a + num(o[OF.changeGiven]), 0));
  if (change) byMethod.push(['Change given (cash back)', -change]);
  const byCashier = group(orders, (o) => rel(o[OF.user]).map((u) => u.fullname).join(', ') || '—', (o) => num(o[OF.total]));
  const bySession = group(orders, (o) => (rel(o[OF.session])[0] || {}).name || '—', (o) => num(o[OF.total]));
  const prodQty = {}; lines.forEach((l) => { const n = (rel(l[LF.product])[0] || {}).name || l[LF.name]; prodQty[n] = r2((prodQty[n] || 0) + num(l[LF.qty])); });
  const byProduct = group(lines, (l) => (rel(l[LF.product])[0] || {}).name || l[LF.name], (l) => num(l[LF.total])).slice(0, 10);
  const byCat = group(lines, (l) => catOfVar[(rel(l[LF.product])[0] || {}).sid] || 'Uncategorised', (l) => num(l[LF.total]));
  const hours = Array.from({ length: 24 }, () => 0);
  sales.forEach((o) => { const h = parseInt(String(o[OF.date] || '').slice(11, 13), 10); if (!isNaN(h)) hours[h] = r2(hours[h] + num(o[OF.total])); });
  const firstH = hours.findIndex((v) => v !== 0), lastH = 23 - hours.slice().reverse().findIndex((v) => v !== 0);
  const hourSpan = firstH < 0 ? [] : hours.map((v, h) => ({ h, v })).slice(Math.max(0, firstH - 1), Math.min(24, lastH + 2));
  const maxH = Math.max(1, ...hourSpan.map((x) => Math.abs(x.v)));

  const tile = (k, v, sub) => <div className="bg-white border rounded-xl p-4"><div className="text-xs text-slate-500">{k}</div><div className="text-2xl font-bold font-mono mt-0.5">{v}</div>{sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}</div>;
  const bars = (title, rows, fmt = money, extra) => {
    const max = Math.max(1, ...rows.map((r) => Math.abs(r[1])));
    return (
      <div className="bg-white border rounded-xl p-4 break-inside-avoid">
        <div className="font-semibold text-sm mb-2">{title}</div>
        {rows.length === 0 ? <div className="text-sm text-slate-400">No data.</div> : rows.map(([k, v]) => (
          <div key={k} className="py-1" title={k + ': ' + fmt(v)}>
            <div className="flex justify-between text-sm gap-2"><span className="truncate">{k}</span><span className="font-mono text-slate-700 whitespace-nowrap">{fmt(v)}{extra ? extra(k) : ''}</span></div>
            <div className="h-1.5 mt-1 rounded-full bg-slate-100"><div className={'h-1.5 rounded-full ' + (v < 0 ? 'bg-slate-400' : 'bg-[#714B67]')} style={{ width: Math.max(2, Math.abs(v) / max * 100) + '%' }} /></div>
          </div>))}
      </div>);
  };

  return (
    <div className="h-full overflow-y-auto" id="pos-receipt">
      {header}
      <div className="hidden print:block px-5 pt-4 text-lg font-semibold">Sales report {range === 'all' ? '(all time)' : from + ' to ' + to}{shop ? ' · ' + (shops.find((s) => s.id === shop) || {}).name : ''}</div>
      <div className="px-5 grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
        {tile('Net sales', money(net), 'incl. tax ' + money(tax))}
        {tile('Gross sales', money(gross), sales.length + ' orders')}
        {tile('Refunds', money(refundAmt), refunds.length + ' refunds')}
        {tile('Average ticket', money(avg))}
      </div>
      <div className="px-5 pt-3">
        <div className="bg-white border rounded-xl p-4">
          <div className="font-semibold text-sm mb-3">Sales by hour (before refunds)</div>
          {hourSpan.length === 0 ? <div className="text-sm text-slate-400">No sales in this range.</div> : (
            <div className="flex items-end gap-1.5 h-40">
              {hourSpan.map(({ h, v }) => (
                <div key={h} className="flex-1 flex flex-col items-center justify-end h-full group" title={String(h).padStart(2, '0') + ':00 · ' + money(v)}>
                  <div className="text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 mb-0.5">{v ? Math.round(v) : ''}</div>
                  <div className={'w-full rounded-t ' + (v < 0 ? 'bg-slate-400' : 'bg-[#714B67]')} style={{ height: Math.max(v ? 3 : 0, Math.abs(v) / maxH * 100) + '%' }} />
                  <div className="text-[10px] text-slate-500 mt-1">{String(h).padStart(2, '0')}</div>
                </div>))}
            </div>)}
        </div>
      </div>
      <div className="px-5 py-3 grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {bars('Payment methods (tendered)', byMethod)}
        {bars('Top products', byProduct, money, (k) => ' · ' + (prodQty[k] || 0) + ' sold')}
        {bars('Categories', byCat)}
        {bars('Cashiers', byCashier)}
        {bars('Sessions', bySession)}
      </div>
    </div>);
}
