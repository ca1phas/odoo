// Payments: every POS payment with method / date filters and totals by method.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, relEq } from '../hap';
import { rel } from '../lib/fields';
import { Btn, Spinner, ErrorBox } from '../ui/kit';
import { WS } from './ids';
import { PF, num, r2, money, dateFilter, RANGES } from './orderShared';
import { OrderDetail } from './Orders';

export default function Payments() {
  const [schema, setSchema] = useState(null);
  const [methods, setMethods] = useState([]);
  const [method, setMethod] = useState('');
  const [range, setRange] = useState('today');
  const [q, setQ] = useState('');
  const [data, setData] = useState({ loading: true, error: '', rows: [], total: 0 });
  const [open, setOpen] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    getSchema(WS.payments).then(setSchema).catch((e) => setData({ loading: false, error: e.message, rows: [], total: 0 }));
    getSchema(WS.methods).then((s) => listRows({ worksheetId: WS.methods, viewId: s.viewId, pageSize: 100 }))
      .then((r) => setMethods(r.rows.map((m) => ({ id: m.rowid, name: m['6ad9aa9fcf181d9d8633979c'] })))).catch(() => {});
  }, []);
  useEffect(() => {
    if (!schema) return;
    let live = true;
    const t = setTimeout(async () => {
      setData((d) => ({ ...d, loading: true, error: '' }));
      const fc = [];
      if (method) fc.push(relEq(PF.method, method));
      const rg = RANGES.find((r) => r.key === range);
      if (rg && rg.from) fc.push(dateFilter(PF.date, rg.from(), rg.to()));
      try {
        // Up to 1,000 payments so the totals cover the whole range.
        const r = await listRows({ worksheetId: WS.payments, viewId: schema.viewId, keyWords: q, filterControls: fc, pageSize: 1000, sortId: PF.date, isAsc: false });
        if (live) setData({ loading: false, error: '', rows: r.rows, total: r.total });
      } catch (e) { if (live) setData({ loading: false, error: e.message, rows: [], total: 0 }); }
    }, q ? 300 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [schema, method, range, q, tick]);

  const by = {};
  data.rows.forEach((p) => { const m = (rel(p[PF.method])[0] || {}).name || 'Other'; by[m] = r2((by[m] || 0) + num(p[PF.amount])); });
  const grand = r2(data.rows.reduce((a, p) => a + num(p[PF.amount]), 0));
  const chip = (on, label, onClick) => <button key={label} onClick={onClick} className={'px-3 py-1 rounded-full text-sm border whitespace-nowrap ' + (on ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white border-slate-300')}>{label}</button>;

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-5 pt-4 pb-2 flex items-center gap-3 flex-wrap">
        <div className="mr-auto"><div className="text-lg font-semibold">Payments</div><div className="text-xs text-slate-500">{data.total} payments</div></div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reference…" className="border rounded-lg px-3 py-1.5 text-sm w-56 bg-white" />
        <Btn onClick={() => setTick((t) => t + 1)} title="Reload">⟳</Btn>
      </div>
      <div className="px-5 pb-3 flex gap-1.5 flex-wrap items-center">
        {chip(!method, 'All methods', () => setMethod(''))}
        {methods.map((m) => chip(method === m.id, m.name, () => setMethod(m.id)))}
        <span className="w-4" />
        {RANGES.map((r) => chip(range === r.key, r.label, () => setRange(r.key)))}
      </div>
      <div className="px-5 pb-3 grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        {Object.entries(by).map(([m, v]) => <div key={m} className="bg-white border rounded-lg p-3"><div className="text-xs text-slate-500">{m}</div><div className="font-mono font-semibold">{money(v)}</div></div>)}
        <div className="bg-[#714B67]/10 border border-[#714B67]/20 rounded-lg p-3"><div className="text-xs text-slate-500">Total</div><div className="font-mono font-bold">{money(grand)}</div></div>
      </div>
      <div className="flex-1 overflow-auto min-h-0 px-5 pb-4">
        {data.error ? <ErrorBox error={data.error} onRetry={() => setTick((t) => t + 1)} /> : !schema || (data.loading && !data.rows.length) ? <Spinner /> : (
          <div className="bg-white border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide"><tr>
                {['Payment', 'Date', 'Order', 'Method', 'Session', 'Cashier', 'Reference', 'Amount'].map((h, i) => <th key={h} className={'px-3 py-2 font-semibold ' + (i === 7 ? 'text-right' : 'text-left')}>{h}</th>)}</tr></thead>
              <tbody className={data.loading ? 'opacity-50' : ''}>
                {data.rows.length === 0 && <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-400">No payments in this range.</td></tr>}
                {data.rows.map((p) => { const ord = rel(p[PF.order])[0]; return (
                  <tr key={p.rowid} onClick={() => ord && setOpen(ord.sid)} className="border-t hover:bg-slate-50 cursor-pointer">
                    <td className="px-3 py-2 font-medium">{p[PF.name]}</td>
                    <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{String(p[PF.date] || '').slice(0, 16)}</td>
                    <td className="px-3 py-2 text-[#714B67]">{ord ? ord.name : '—'}</td>
                    <td className="px-3 py-2">{(rel(p[PF.method])[0] || {}).name || '—'}</td>
                    <td className="px-3 py-2 text-slate-600">{(rel(p[PF.session])[0] || {}).name || '—'}</td>
                    <td className="px-3 py-2 text-slate-600 truncate max-w-[140px]">{rel(p[PF.user]).map((u) => u.fullname).join(', ')}</td>
                    <td className="px-3 py-2 text-slate-500">{p[PF.ref] || ''}</td>
                    <td className={'px-3 py-2 text-right font-mono ' + (num(p[PF.amount]) < 0 ? 'text-rose-600' : '')}>{money(p[PF.amount])}</td>
                  </tr>); })}
              </tbody>
            </table>
          </div>)}
      </div>
      {open && <OrderDetail rowId={open} onClose={() => setOpen(null)} onOpen={(id) => setOpen(id)} onChanged={() => setTick((t) => t + 1)} />}
    </div>);
}
