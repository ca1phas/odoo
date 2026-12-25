// Register module: pick a terminal (POS Terminal Workbench row), then run the till.
import React, { useEffect, useState } from 'react';
import { config } from 'mdye';
import { listRows, getRow } from '../hap';
import { rel, keysOf } from '../lib/fields';
import { Btn, Spinner, ErrorBox } from '../ui/kit';
import RecordForm from '../ui/RecordForm';
import POSTerminal from '../POSTerminal';
import { WS } from './ids';

const F = {
  name: '6ae057d2cf693fce891b8b48', status: '6ae057d2cf693fce891b8b49',
  config: '6ae057d2cf693fce891b8b4a', session: '6ae057d2cf693fce891b8b4c',
  customer: '6ae057d2cf693fce891b8b4f', last: '6ae057d2cf693fce891b8b54',
  count: '6ae057d2cf693fce891b8b55', total: '6ae057d2cf693fce891b8b56',
};
export const STATUS = {
  '56d6f668-09db-4953-9d3c-d79f62109d66': { label: 'Open', cls: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  '31088e67-b16f-4c09-bfec-6d51727abda2': { label: 'In use', cls: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  '5d214778-1a0c-40db-a08e-6c96211f2489': { label: 'Reconciling', cls: 'bg-sky-100 text-sky-800', dot: 'bg-sky-500' },
  'd5fb895a-ae69-4601-bca7-42c49f3a2c8f': { label: 'Closed', cls: 'bg-slate-200 text-slate-600', dot: 'bg-slate-400' },
};
const LAST_KEY = 'pos-view-last-terminal';
const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

const shopOf = (r) => (rel(r[F.config])[0] || {}).sid;

export default function Register({ visible, order, onTaken }) {
  const worksheetId = WS.workbench;
  const [list, setList] = useState({ loading: true, error: '', rows: [] });
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(null);
  const [opening, setOpening] = useState('');
  const [form, setForm] = useState(null);
  const lastId = lsGet(LAST_KEY);

  async function loadTerminals() {
    setList((s) => ({ ...s, loading: true, error: '' }));
    try {
      const viewId = config.worksheetId === worksheetId ? config.viewId : '';
      const r = await listRows({ worksheetId, viewId, pageSize: 200 });
      const ids = r.rows.map((x) => x.rowid);
      const rows = [];
      for (let i = 0; i < ids.length; i += 8) rows.push(...(await Promise.all(ids.slice(i, i + 8).map((id) => getRow(worksheetId, id).then((x) => x.row)))));
      rows.sort((a, b) => String(a[F.name] || '').localeCompare(String(b[F.name] || '')));
      setList({ loading: false, error: '', rows });
    } catch (e) { setList({ loading: false, error: (e && e.message) || String(e), rows: [] }); }
  }
  useEffect(() => { loadTerminals(); }, []);
  useEffect(() => { if (visible && !active) loadTerminals(); }, [visible]);

  // An order handed over by another page opens a register of its shop: the one on the screen, the only one, or the one used here last. Else the list asks.
  useEffect(() => {
    if (!order || list.loading || (active && shopOf(active) === order.shop)) return;
    const own = list.rows.filter((r) => shopOf(r) === order.shop), row = own.length === 1 ? own[0] : own.find((r) => r.rowid === lsGet(LAST_KEY));
    setActive(null);
    if (row) openTerminal(row);
  }, [order, list.loading]);

  async function openTerminal(row) {
    setOpening(row.rowid);
    try { const fresh = (await getRow(worksheetId, row.rowid)).row; lsSet(LAST_KEY, row.rowid); setActive(fresh); }
    catch (e) { setList((s) => ({ ...s, error: (e && e.message) || String(e) })); }
    finally { setOpening(''); }
  }

  if (active) return <POSTerminal key={active.rowid} terminal={active} visible={visible} order={order && shopOf(active) === order.shop ? order : null} onTaken={onTaken} onBack={() => { setActive(null); loadTerminals(); }} />;

  const q = search.trim().toLowerCase();
  const shown = list.rows.filter((r) => (!order || shopOf(r) === order.shop)).filter((r) => !q || [r[F.name], (rel(r[F.config])[0] || {}).name].join(' ').toLowerCase().includes(q));

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-5 pt-4 pb-3 flex items-center gap-3 flex-wrap">
        <div className="mr-auto"><div className="text-lg font-semibold">Register</div><div className="text-xs text-slate-500">{order ? 'Choose the terminal for order ' + order.name : 'Choose a terminal to start selling'}</div></div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search terminals" className="border rounded-lg px-3 py-1.5 text-sm w-56 bg-white" />
        <Btn onClick={loadTerminals} title="Reload">⟳</Btn>
        <Btn kind="primary" onClick={() => setForm({ rowId: null })}>+ New terminal</Btn>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-5">
        {list.loading && <Spinner text="Loading terminals…" />}
        {!list.loading && list.error && <ErrorBox error={list.error} onRetry={loadTerminals} />}
        {!list.loading && !list.error && shown.length === 0 && (
          <div className="text-sm text-slate-500 py-10 text-center">{order && !q ? 'The shop of order ' + order.name + ' has no terminal yet. Use "+ New terminal".' : list.rows.length ? 'No terminals match.' : 'No terminals yet. Use "+ New terminal" and link a POS Configuration.'}</div>)}
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {!list.loading && shown.map((r) => {
            const st = STATUS[keysOf(r[F.status])[0]] || STATUS['d5fb895a-ae69-4601-bca7-42c49f3a2c8f'];
            const cfg = rel(r[F.config])[0], ses = rel(r[F.session])[0], cust = rel(r[F.customer])[0];
            return (
              <div key={r.rowid} onClick={() => !opening && openTerminal(r)}
                className={'bg-white rounded-xl border p-4 cursor-pointer hover:border-[#714B67] hover:shadow transition flex flex-col gap-2 ' + (r.rowid === lastId ? 'ring-2 ring-[#714B67]/30' : '')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{r[F.name] || '(unnamed terminal)'}</div>
                    <div className="text-xs text-slate-500 truncate">{cfg ? cfg.name : <span className="text-rose-600">No POS Configuration linked</span>}</div>
                  </div>
                  <span className={'text-xs px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap ' + st.cls}><span className={'w-1.5 h-1.5 rounded-full ' + st.dot}></span>{st.label}</span>
                </div>
                <div className="text-xs text-slate-600 grid grid-cols-2 gap-x-2 gap-y-0.5">
                  <span className="text-slate-400">Session</span><span className="truncate">{ses ? ses.name : '—'}</span>
                  <span className="text-slate-400">Today</span><span>{Number(r[F.count]) || 0} orders · {money(r[F.total])}</span>
                  <span className="text-slate-400">Last order</span><span className="truncate">{r[F.last] || '—'}</span>
                  {cust && <><span className="text-slate-400">Default customer</span><span className="truncate">{cust.name}</span></>}
                </div>
                <div className="flex gap-2 mt-1">
                  <button disabled={!!opening} className="flex-1 py-2 rounded-lg bg-[#714B67] text-white text-sm font-semibold">{opening === r.rowid ? 'Opening…' : 'Open register'}</button>
                  <button onClick={(e) => { e.stopPropagation(); setForm({ rowId: r.rowid }); }} className="px-3 py-2 rounded-lg border text-sm" title="Edit terminal">Edit</button>
                </div>
              </div>);
          })}
        </div>
      </div>
      {form && <RecordForm worksheetId={worksheetId} rowId={form.rowId} title={form.rowId ? 'Edit terminal' : 'New terminal'} onClose={() => setForm(null)}
        onSaved={() => { setForm(null); loadTerminals(); }} onDeleted={() => { setForm(null); loadTerminals(); }} />}
    </div>);
}
