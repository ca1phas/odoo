// Deliveries: the Inventory transfers POS creates (origin POS/...), with their moves and
// serial lines, and Inventory's own buttons (Mark as To Do, Check Availability, Validate, Cancel).
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, getRow, fullRows, relationFull, runButton, optEq, waitFor } from '../hap';
import { rel, keysOf, options } from '../lib/fields';
import { Btn, Modal, Spinner, ErrorBox, useUI } from '../ui/kit';
import { OrderDetail } from './Orders';
import { OF } from './orderShared';
import { WS } from './ids';

export const TRANSFERS = '6ac303825e337edf2bf1b7b4';
const MOVES = '6ac3228d6f62fbbb4fe6e613';
const MOVE_LINES = '6ac323960e590eb436fe2dd9';
const TF = {
  name: '6ac313b75e337edf2bf1ba04', type: '6ac3275b896787ba36304b44', partner: '6ac313b75e337edf2bf1ba05', scheduled: '6ac313b75e337edf2bf1ba07',
  origin: '6ac313b75e337edf2bf1ba09', state: '6ac313b75e337edf2bf1ba0a', from: '6ac3275b896787ba36304b3e', to: '6ac3275b896787ba36304b3c',
  error: '6ac5a7e30e590eb436fe6264', moves: '6ac327555e337edf2bf1bf5d', done: '6ac324270e590eb436fe2e7b', returnOf: '6ac3275b896787ba36304b48',
  lines: '6ac327555e337edf2bf1bfb5', note: '6ac313b75e337edf2bf1ba1d', posted: '6ac324270e590eb436fe2e80',
};
const MF = { desc: '6ac322a60e590eb436fe2d91', product: '6ac327555e337edf2bf1bf62', unit: '6ac327555e337edf2bf1bf66', demand: '6ac322a60e590eb436fe2d92', qty: '6ac322a60e590eb436fe2d93', state: '6ac322a60e590eb436fe2d95' };
const LNF = { qty: '6ac3239c0e590eb436fe2de4', lotName: '6ac3239c0e590eb436fe2de9', state: '6ac3239c0e590eb436fe2dec', lot: '6ac327555e337edf2bf1bfaa', product: '6ac327555e337edf2bf1bfb8' };
const TS = { draft: '01878e19-ec41-4511-b49b-bf31d9017a00', ready: '974fa785-5cd4-47d3-b43a-95b809fafeb0', done: '6b909437-554e-4490-8b79-f6f936c9ce72', cancelled: 'fce4e631-ad56-4c51-9382-5c75a550a303' };
const BTN = { todo: '6ac628e091143e1169ed160f', check: '6ac5afa80e590eb436fe6394', validate: '6ac5a9a7896787ba36308321', cancel: '6ac5b0220e590eb436fe63a1' };
const CLS = { [TS.draft]: 'bg-slate-100 text-slate-600', [TS.ready]: 'bg-sky-100 text-sky-800', [TS.done]: 'bg-emerald-100 text-emerald-800', [TS.cancelled]: 'bg-rose-100 text-rose-700' };
// Inventory writes "OK" into its error field after a clean run.
const errText = (r) => { const e = String((r && r[TF.error]) || '').trim(); return e && e.toUpperCase() !== 'OK' ? e : ''; };
const num = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };

function useLabels() {
  const [s, setS] = useState(null);
  useEffect(() => { getSchema(TRANSFERS).then(setS).catch(() => {}); }, []);
  return (k) => ((s && options(s.byId[TF.state]).find((o) => o.key === k)) || {}).value || '—';
}

export default function Deliveries() {
  const label = useLabels();
  const [state, setState] = useState('open');
  const [q, setQ] = useState('');
  const [data, setData] = useState({ loading: true, error: '', rows: [] });
  const [open, setOpen] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    const t = setTimeout(async () => {
      setData((d) => ({ ...d, loading: true, error: '' }));
      try {
        const s = await getSchema(TRANSFERS);
        const fc = state === 'done' ? [optEq(TF.state, TS.done)] : state === 'cancelled' ? [optEq(TF.state, TS.cancelled)] : [];
        const r = await listRows({ worksheetId: TRANSFERS, viewId: s.viewId, keyWords: q || 'POS/', filterControls: fc, pageSize: 200, sortId: 'ctime', isAsc: false });
        let rows = r.rows.filter((x) => String(x[TF.origin] || '').startsWith('POS/'));
        if (state === 'open') rows = rows.filter((x) => ![TS.done, TS.cancelled].includes(keysOf(x[TF.state])[0]));
        rows = await fullRows(TRANSFERS, rows.slice(0, 100)); // the list view leaves out locations and return links
        if (live) setData({ loading: false, error: '', rows });
      } catch (e) { if (live) setData({ loading: false, error: e.message, rows: [] }); }
    }, q ? 300 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [state, q, tick]);

  const chip = (k, l) => <button key={k} onClick={() => setState(k)} className={'px-3 py-1 rounded-full text-sm border ' + (state === k ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white border-slate-300')}>{l}</button>;
  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-5 pt-4 pb-2 flex items-center gap-3 flex-wrap">
        <div className="mr-auto"><div className="text-lg font-semibold">Deliveries</div><div className="text-xs text-slate-500">Stock leaves (or returns to) the shelf when a transfer is validated</div></div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search transfer or order…" className="border rounded-lg px-3 py-1.5 text-sm w-56 bg-white" />
        <Btn onClick={() => setTick((t) => t + 1)} title="Reload">⟳</Btn>
      </div>
      <div className="px-5 pb-3 flex gap-1.5">{chip('open', 'To process')}{chip('done', 'Done')}{chip('cancelled', 'Cancelled')}{chip('all', 'All')}</div>
      <div className="flex-1 overflow-auto min-h-0 px-5 pb-4">
        {data.error ? <ErrorBox error={data.error} onRetry={() => setTick((t) => t + 1)} /> : data.loading && !data.rows.length ? <Spinner /> : (
          <div className="bg-white border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide"><tr>
                {['Transfer', 'Order', 'From', 'To', 'Scheduled', 'Status', 'Note'].map((h) => <th key={h} className="px-3 py-2 font-semibold text-left">{h}</th>)}</tr></thead>
              <tbody className={data.loading ? 'opacity-50' : ''}>
                {data.rows.length === 0 && <tr><td colSpan={7} className="px-3 py-10 text-center text-slate-400">Nothing here.</td></tr>}
                {data.rows.map((t) => { const st = keysOf(t[TF.state])[0]; const isReturn = rel(t[TF.returnOf]).length > 0; return (
                  <tr key={t.rowid} onClick={() => setOpen(t.rowid)} className="border-t hover:bg-slate-50 cursor-pointer">
                    <td className="px-3 py-2 font-medium whitespace-nowrap">{t[TF.name]}{isReturn && <span className="ml-1.5 text-[10px] bg-amber-100 text-amber-800 px-1.5 rounded">RETURN</span>}</td>
                    <td className="px-3 py-2 text-[#714B67]">{t[TF.origin]}</td>
                    <td className="px-3 py-2 text-slate-600">{(rel(t[TF.from])[0] || {}).name || '—'}</td>
                    <td className="px-3 py-2 text-slate-600">{(rel(t[TF.to])[0] || {}).name || '—'}</td>
                    <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{String(t[TF.scheduled] || '').slice(0, 16)}</td>
                    <td className="px-3 py-2"><span className={'text-xs px-2 py-0.5 rounded-full whitespace-nowrap ' + (CLS[st] || 'bg-amber-100 text-amber-800')}>{label(st)}</span></td>
                    <td className="px-3 py-2 text-xs text-rose-600 truncate max-w-[220px]">{errText(t)}</td>
                  </tr>); })}
              </tbody>
            </table>
          </div>)}
      </div>
      {open && <TransferDetail rowId={open} label={label} onClose={() => setOpen(null)} onChanged={() => setTick((t) => t + 1)} />}
    </div>);
}

function TransferDetail({ rowId, label, onClose, onChanged }) {
  const { toast, confirm } = useUI();
  const [t, setT] = useState(null);
  const [moves, setMoves] = useState([]);
  const [lines, setLines] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [order, setOrder] = useState(null);

  async function load() {
    try {
      const row = (await getRow(TRANSFERS, rowId)).row;
      const [ms, ls] = await Promise.all([relationFull(TRANSFERS, TF.moves, rowId, MOVES), relationFull(TRANSFERS, TF.lines, rowId, MOVE_LINES).catch(() => [])]);
      setT(row); setMoves(ms); setLines(ls); setErr('');
      return row;
    } catch (e) { setErr(e.message || String(e)); return null; }
  }
  useEffect(() => { load(); }, [rowId]);

  async function act(btn, what, ask) {
    if (ask && !(await confirm(ask))) return;
    setBusy(what + '…');
    try {
      const before = t.utime, st0 = keysOf(t[TF.state])[0];
      await runButton(TRANSFERS, rowId, btn);
      // Inventory's workflows write in several steps: wait for the status to change, else for it to settle.
      let last = null, quiet = 0;
      const row = await waitFor(async () => {
        const r = (await getRow(TRANSFERS, rowId)).row;
        if (keysOf(r[TF.state])[0] !== st0) return r;
        if (r.utime !== before) { quiet = last && last.utime === r.utime ? quiet + 1 : 0; last = r; if (quiet >= 4) return r; }
        return null;
      }, { tries: 30 });
      await new Promise((res) => setTimeout(res, 1500)); // let follow-up workflows (order hand-back) finish
      const fresh = await load();
      onChanged && onChanged();
      const r = fresh || row;
      if (!r) toast(what + ' sent. Nothing changed yet; reload in a moment.', 'info');
      else if (errText(r)) toast(errText(r), 'error');
      else toast(what + ' done: ' + label(keysOf(r[TF.state])[0]), 'success');
    } catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(''); }
  }

  if (err && !t) return <Modal title="Transfer" onClose={onClose}><ErrorBox error={err} onRetry={load} /></Modal>;
  if (!t) return <Modal title="Transfer" onClose={onClose}><Spinner /></Modal>;
  const st = keysOf(t[TF.state])[0];
  const closed = st === TS.done || st === TS.cancelled;
  const orderName = String(t[TF.origin] || '');
  async function openOrder() {
    try {
      const s = await getSchema(WS.orders);
      const r = await listRows({ worksheetId: WS.orders, viewId: s.viewId, keyWords: orderName, pageSize: 5 });
      const hit = r.rows.find((x) => x[OF.name] === orderName);
      if (hit) setOrder(hit.rowid); else toast('Order ' + orderName + ' not found', 'error');
    } catch (e) { toast(e.message || String(e), 'error'); }
  }

  return (
    <Modal title={'Transfer ' + t[TF.name]} onClose={busy ? null : onClose} width="max-w-3xl"
      footer={<>
        {!closed && <Btn kind="ghost" className="mr-auto text-rose-600" disabled={!!busy} onClick={() => act(BTN.cancel, 'Cancel', { title: 'Cancel transfer', message: 'Cancel ' + t[TF.name] + '? No stock will move, and the POS order is marked as failed delivery.', okText: 'Cancel transfer', danger: true, cancelText: 'Keep' })}>Cancel transfer</Btn>}
        {st === TS.draft && <Btn disabled={!!busy} onClick={() => act(BTN.todo, 'Mark as To Do')}>Mark as To Do</Btn>}
        {!closed && <Btn disabled={!!busy} onClick={() => act(BTN.check, 'Check availability')}>Check availability</Btn>}
        {!closed && <Btn kind="primary" disabled={!!busy} onClick={() => act(BTN.validate, 'Validate', { title: 'Validate ' + t[TF.name], message: 'Post this transfer now? Stock moves from ' + ((rel(t[TF.from])[0] || {}).name || '?') + ' to ' + ((rel(t[TF.to])[0] || {}).name || '?') + '.', okText: 'Validate' })}>{busy || 'Validate'}</Btn>}
        <Btn disabled={!!busy} onClick={onClose}>Close</Btn>
      </>}>
      <div className="p-4 flex flex-col gap-4 text-sm">
        {busy && <div className="text-xs bg-slate-900 text-white rounded px-3 py-1.5 self-start">{busy}</div>}
        <div className="flex flex-wrap gap-x-6 gap-y-1 items-center">
          <span className={'text-xs px-2 py-0.5 rounded-full ' + (CLS[st] || 'bg-amber-100 text-amber-800')}>{label(st)}</span>
          <span>Order: <button onClick={openOrder} className="underline text-[#714B67]">{orderName}</button></span>
          <span className="text-slate-600">{(rel(t[TF.type])[0] || {}).name}</span>
          <span className="text-slate-600">{(rel(t[TF.from])[0] || {}).name} → {(rel(t[TF.to])[0] || {}).name}</span>
          <span className="text-slate-600">Scheduled {String(t[TF.scheduled] || '').slice(0, 16)}</span>
          {t[TF.done] && <span className="text-slate-600">Done {String(t[TF.done]).slice(0, 16)}</span>}
          {rel(t[TF.returnOf])[0] && <span className="text-slate-600">Return of {rel(t[TF.returnOf])[0].name}</span>}
        </div>
        {errText(t) && <div className="bg-rose-50 text-rose-700 rounded-lg px-3 py-2 whitespace-pre-wrap">{errText(t)}</div>}
        {t[TF.note] && <div className="text-slate-600">{t[TF.note]}</div>}
        <div>
          <div className="font-semibold mb-1">Products</div>
          <table className="w-full"><thead className="text-xs text-slate-500 uppercase"><tr className="border-b"><th className="text-left py-1">Product</th><th className="text-right">Demand</th><th className="text-right">Done</th><th className="text-right">Status</th></tr></thead>
            <tbody>{moves.length === 0 ? <tr><td colSpan={4} className="py-3 text-slate-400">No moves.</td></tr> : moves.map((m) => (
              <tr key={m.rowid} className="border-b"><td className="py-1">{(rel(m[MF.product])[0] || {}).name || m[MF.desc]}</td>
                <td className="text-right font-mono">{num(m[MF.demand])} {(rel(m[MF.unit])[0] || {}).name || ''}</td>
                <td className="text-right font-mono">{num(m[MF.qty])}</td>
                <td className="text-right text-xs text-slate-600"><MoveState m={m} /></td></tr>))}</tbody></table>
        </div>
        {lines.length > 0 && (
          <div>
            <div className="font-semibold mb-1">Serial / lot lines</div>
            {lines.map((l) => <div key={l.rowid} className="flex justify-between border-b py-1"><span>{(rel(l[LNF.product])[0] || {}).name} · <span className="font-mono">{(rel(l[LNF.lot])[0] || {}).name || l[LNF.lotName] || '—'}</span></span><span className="font-mono">{num(l[LNF.qty])}</span></div>)}
          </div>)}
      </div>
      {order && <OrderDetail rowId={order} onClose={() => setOrder(null)} onOpen={setOrder} />}
    </Modal>);
}

function MoveState({ m }) {
  const [label, setLabel] = useState('');
  useEffect(() => { getSchema(MOVES).then((s) => setLabel((options(s.byId[MF.state]).find((o) => o.key === keysOf(m[MF.state])[0]) || {}).value || '')).catch(() => {}); }, [m]);
  return <span>{label}</span>;
}
