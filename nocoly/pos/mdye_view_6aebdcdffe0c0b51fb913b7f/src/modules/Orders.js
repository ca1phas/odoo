// Orders back office: find orders, open one, take payment, refund, cancel, edit notes, reprint.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, getRow, addRow, updateRow, deleteRows, relationRows, relationFull, runButton, relEq, optEq, waitFor, currentUser } from '../hap';
import { rel, keysOf, stamp } from '../lib/fields';
import { Btn, Modal, Spinner, ErrorBox, useUI } from '../ui/kit';
import { WS } from './ids';
import { OF, LF, PF, OK, STATE, INV, REFUND_BTN, PM, CASH_KEY, CFG_METHODS, SES_CONFIG, num, r2, money, dateFilter, RANGES } from './orderShared';

const PAGE = 50;
const LOT_NAME = '6adaffb2cf693fce891ada5c';
const Badge = ({ k }) => { const s = STATE[k] || { label: '—', cls: 'bg-slate-100 text-slate-500' }; return <span className={'text-xs px-2 py-0.5 rounded-full whitespace-nowrap ' + s.cls}>{s.label}</span>; };

export default function Orders() {
  const [schema, setSchema] = useState(null);
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const [range, setRange] = useState('30d');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ loading: true, error: '', rows: [], total: 0 });
  const [open, setOpen] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => { getSchema(WS.orders).then(setSchema).catch((e) => setData({ loading: false, error: e.message, rows: [], total: 0 })); }, []);
  useEffect(() => { setPage(1); }, [q, state, range]);
  useEffect(() => {
    if (!schema) return;
    let live = true;
    const t = setTimeout(async () => {
      setData((d) => ({ ...d, loading: true, error: '' }));
      const fc = [];
      if (state) fc.push(optEq(OF.state, state));
      const rg = RANGES.find((r) => r.key === range);
      if (rg && rg.from) fc.push(dateFilter(OF.date, rg.from(), rg.to()));
      try {
        const r = await listRows({ worksheetId: WS.orders, viewId: schema.viewId, keyWords: q, filterControls: fc, pageIndex: page, pageSize: PAGE, sortId: OF.date, isAsc: false });
        if (live) setData({ loading: false, error: '', rows: r.rows, total: r.total });
      } catch (e) { if (live) setData({ loading: false, error: e.message, rows: [], total: 0 }); }
    }, q ? 300 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [schema, q, state, range, page, tick]);

  const reload = () => setTick((t) => t + 1);
  const pages = Math.max(1, Math.ceil(data.total / PAGE));
  const sum = r2(data.rows.reduce((a, r) => a + (keysOf(r[OF.state])[0] === OK.cancelled ? 0 : num(r[OF.total])), 0));
  const chip = (on, label, onClick) => <button key={label} onClick={onClick} className={'px-3 py-1 rounded-full text-sm border whitespace-nowrap ' + (on ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white border-slate-300')}>{label}</button>;

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-5 pt-4 pb-2 flex items-center gap-3 flex-wrap">
        <div className="mr-auto"><div className="text-lg font-semibold">Orders</div><div className="text-xs text-slate-500">{data.total} orders · {money(sum)} on this page</div></div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reference, customer…" className="border rounded-lg px-3 py-1.5 text-sm w-60 bg-white" />
        <Btn onClick={reload} title="Reload">⟳</Btn>
      </div>
      <div className="px-5 pb-3 flex gap-1.5 flex-wrap items-center">
        {chip(!state, 'All', () => setState(''))}
        {[OK.new, OK.paid, OK.posted, OK.cancelled].map((k) => chip(state === k, STATE[k].label, () => setState(k)))}
        <span className="w-4" />
        {RANGES.map((r) => chip(range === r.key, r.label, () => setRange(r.key)))}
      </div>
      <div className="flex-1 overflow-auto min-h-0 px-5 pb-4">
        {data.error ? <ErrorBox error={data.error} onRetry={reload} /> : !schema || (data.loading && !data.rows.length) ? <Spinner /> : (
          <div className="bg-white border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide"><tr>
                {['Order', 'Date', 'Customer', 'Session', 'Cashier', 'Status', 'Delivery', 'Total'].map((h, i) => <th key={h} className={'px-3 py-2 font-semibold ' + (i === 7 ? 'text-right' : 'text-left')}>{h}</th>)}</tr></thead>
              <tbody className={data.loading ? 'opacity-50' : ''}>
                {data.rows.length === 0 && <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-400">No orders match.</td></tr>}
                {data.rows.map((r) => { const inv = INV[keysOf(r[OF.invStatus])[0]]; const isRefund = rel(r[OF.refundOf]).length > 0; return (
                  <tr key={r.rowid} onClick={() => setOpen(r.rowid)} className="border-t hover:bg-slate-50 cursor-pointer">
                    <td className="px-3 py-2 font-medium whitespace-nowrap">{r[OF.name]}{isRefund && <span className="ml-1.5 text-[10px] bg-rose-100 text-rose-700 px-1.5 rounded">REFUND</span>}</td>
                    <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{String(r[OF.date] || '').slice(0, 16)}</td>
                    <td className="px-3 py-2 text-slate-600 truncate max-w-[180px]">{(rel(r[OF.partner])[0] || {}).name || 'Walk-in'}</td>
                    <td className="px-3 py-2 text-slate-600">{(rel(r[OF.session])[0] || {}).name || '—'}</td>
                    <td className="px-3 py-2 text-slate-600 truncate max-w-[140px]">{rel(r[OF.user]).map((u) => u.fullname).join(', ')}</td>
                    <td className="px-3 py-2"><Badge k={keysOf(r[OF.state])[0]} /></td>
                    <td className={'px-3 py-2 text-xs ' + (inv ? inv.cls : 'text-slate-400')}>{inv ? inv.label : '—'}</td>
                    <td className="px-3 py-2 text-right font-mono">{money(r[OF.total])}</td>
                  </tr>); })}
              </tbody>
            </table>
          </div>)}
        {pages > 1 && <div className="flex items-center justify-end gap-2 pt-3 text-sm text-slate-500"><Btn disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</Btn><span>{page} / {pages}</span><Btn disabled={page >= pages} onClick={() => setPage(page + 1)}>›</Btn></div>}
      </div>
      {open && <OrderDetail rowId={open} onClose={() => setOpen(null)} onOpen={(id) => setOpen(id)} onChanged={reload} />}
    </div>);
}

export function OrderDetail({ rowId, onClose, onOpen, onChanged }) {
  const { toast, confirm } = useUI();
  const [o, setO] = useState(null);
  const [lines, setLines] = useState([]);
  const [lots, setLots] = useState({});
  const [pays, setPays] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [methods, setMethods] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [pay, setPay] = useState(null);
  const [notes, setNotes] = useState(null);
  const [qtyEdit, setQtyEdit] = useState({});

  async function load() {
    setErr('');
    try {
      const row = (await getRow(WS.orders, rowId)).row;
      const [ls, ps, rf] = await Promise.all([relationFull(WS.orders, OF.lines, rowId, WS.orderLines), relationFull(WS.orders, OF.payments, rowId, WS.payments), relationFull(WS.orders, OF.refunds, rowId, WS.orders).catch(() => [])]);
      setO(row); setLines(ls); setPays(ps); setRefunds(rf); setQtyEdit({});
      const tracked = ls.filter((l) => num(l[LF.packLots]) > 0);
      const lm = {};
      await Promise.all(tracked.map(async (l) => { try { lm[l.rowid] = (await relationRows(WS.orderLines, LF.packLots, l.rowid)).map((x) => x[LOT_NAME]).filter(Boolean); } catch (e) {} }));
      setLots(lm);
      const ses = rel(row[OF.session])[0];
      if (ses) {
        try {
          const s = (await getRow(WS.sessions, ses.sid)).row; const cfg = rel(s[SES_CONFIG])[0];
          const c = cfg ? (await getRow(WS.configs, cfg.sid)).row : {};
          const ms = await Promise.all(rel(c[CFG_METHODS]).map((m) => getRow(WS.methods, m.sid).then((x) => x.row).catch(() => null)));
          setMethods(ms.filter((m) => m && m[PM.active] === '1').map((m) => ({ id: m.rowid, name: m[PM.name], isCash: keysOf(m[PM.type])[0] === CASH_KEY })));
        } catch (e) { setMethods([]); }
      }
    } catch (e) { setErr(e.message || String(e)); }
  }
  useEffect(() => { setO(null); load(); }, [rowId]);

  if (err && !o) return <Modal title="Order" onClose={onClose}><ErrorBox error={err} onRetry={load} /></Modal>;
  if (!o) return <Modal title="Order" onClose={onClose}><Spinner /></Modal>;

  const st = keysOf(o[OF.state])[0];
  const total = num(o[OF.total]), due = num(o[OF.due]);
  const isRefund = rel(o[OF.refundOf]).length > 0;
  const refundOf = rel(o[OF.refundOf])[0];
  const inv = INV[keysOf(o[OF.invStatus])[0]];
  const canPay = st === OK.new && Math.abs(due) >= 0.005 && (isRefund ? total < 0 : total > 0);
  const canRefund = (st === OK.paid || st === OK.posted) && !isRefund && total > 0 && num(o[OF.refundable]) > 0;
  const canCancel = st === OK.new && pays.length === 0;
  const editLines = st === OK.new && isRefund && pays.length === 0;
  const after = async (msg) => { toast(msg, 'success'); await load(); onChanged && onChanged(); };

  async function doPay(method, amount, ref) {
    const me = currentUser();
    const ses = rel(o[OF.session])[0];
    setBusy('Recording payment…');
    try {
      await addRow(WS.payments, [
        { controlId: PF.order, type: 29, value: JSON.stringify([{ sid: rowId }]) },
        { controlId: PF.method, type: 29, value: JSON.stringify([{ sid: method.id }]) },
        { controlId: PF.amount, type: 8, value: String(r2(amount)) },
        { controlId: PF.date, type: 16, value: stamp(new Date()) },
        me.accountId ? { controlId: PF.user, type: 26, value: JSON.stringify([{ accountId: me.accountId }]) } : null,
        ses ? { controlId: PF.session, type: 29, value: JSON.stringify([{ sid: ses.sid }]) } : null,
        ref ? { controlId: PF.ref, type: 2, value: ref } : null,
      ]);
      setPay(null);
      setBusy('Confirming…');
      const paid = await waitFor(async () => keysOf((await getRow(WS.orders, rowId)).row[OF.state])[0] === OK.paid, { tries: 15 });
      await after(paid ? 'Payment recorded. Order is Paid.' : 'Payment recorded. The order is not fully paid yet.');
    } catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(''); }
  }
  async function doRefund() {
    if (!(await confirm({ title: 'Refund ' + o[OF.name], message: 'Create a refund order for everything not yet refunded? You can lower quantities on the refund before paying it out. The refund goes into the open session of this shop.', okText: 'Create refund' }))) return;
    setBusy('Creating refund…');
    try {
      const before = new Set(refunds.map((r) => r.rowid));
      await runButton(WS.orders, rowId, REFUND_BTN);
      const ref = await waitFor(async () => (await relationFull(WS.orders, OF.refunds, rowId, WS.orders)).find((r) => !before.has(r.rowid) || keysOf(r[OF.state])[0] === OK.new), { tries: 15 });
      if (!ref) throw new Error('No refund was created. Make sure a session is open for this shop, and that no unfinished refund exists.');
      // Wait for the copied lines before showing it.
      await waitFor(async () => num((await getRow(WS.orders, ref.rowid)).row[OF.lines]) > 0, { tries: 10 });
      onChanged && onChanged();
      toast('Refund ' + (ref[OF.name] || '') + ' created', 'success');
      onOpen(ref.rowid);
    } catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(''); }
  }
  async function doCancel() {
    if (!(await confirm({ title: 'Cancel order', message: 'Cancel ' + o[OF.name] + '? It has no payments.', okText: 'Cancel order', danger: true, cancelText: 'Keep' }))) return;
    setBusy('Cancelling…');
    try { await updateRow(WS.orders, rowId, [{ controlId: OF.state, type: 11, value: JSON.stringify([OK.cancelled]) }]); await after('Order cancelled'); }
    catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(''); }
  }
  async function saveNotes() {
    setBusy('Saving…');
    try { await updateRow(WS.orders, rowId, [{ controlId: OF.note, type: 2, value: notes.note }, { controlId: OF.internal, type: 2, value: notes.internal }]); setNotes(null); await after('Notes saved'); }
    catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(''); }
  }
  async function saveQty(l) {
    const max = Math.abs(num((lines.find((x) => x.rowid === l.rowid) || {})[LF.qty]));
    const v = -Math.min(Math.abs(num(qtyEdit[l.rowid])), max);
    setBusy('Updating line…');
    try {
      if (v === 0) await deleteRows(WS.orderLines, [l.rowid]);
      else await updateRow(WS.orderLines, l.rowid, [{ controlId: LF.qty, type: 6, value: String(v) }]);
      await new Promise((res) => setTimeout(res, 1500)); // let the order's rollups recalculate
      await after(v === 0 ? 'Line removed' : 'Quantity updated');
    } catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(''); }
  }

  const sortedLines = lines.slice().sort((a, b) => String(a[LF.name]).localeCompare(String(b[LF.name])));
  return (
    <Modal title={(isRefund ? 'Refund ' : 'Order ') + o[OF.name]} onClose={busy ? null : onClose} width="max-w-4xl"
      footer={<>
        {canCancel && <Btn kind="ghost" className="mr-auto text-rose-600" disabled={!!busy} onClick={doCancel}>Cancel order</Btn>}
        <Btn disabled={!!busy} onClick={() => setNotes({ note: o[OF.note] || '', internal: o[OF.internal] || '' })}>Notes</Btn>
        <Btn disabled={!!busy} onClick={() => window.print()}>🖨 Receipt</Btn>
        {canRefund && <Btn disabled={!!busy} onClick={doRefund}>↩ Refund</Btn>}
        {canPay && <Btn kind="primary" disabled={!!busy || !methods.length} onClick={() => setPay({ method: methods[0], amount: due.toFixed(2), ref: '' })}>{isRefund ? 'Pay out refund' : 'Take payment'}</Btn>}
        <Btn kind={canPay ? 'default' : 'primary'} disabled={!!busy} onClick={onClose}>Close</Btn>
      </>}>
      <div className="p-4 flex flex-col gap-4 text-sm">
        {busy && <div className="text-xs bg-slate-900 text-white rounded px-3 py-1.5 self-start">{busy}</div>}
        <div className="flex flex-wrap gap-x-6 gap-y-1 items-center">
          <Badge k={st} />
          <span className="text-slate-600">{String(o[OF.date] || '').slice(0, 16)}</span>
          <span>Customer: <b>{(rel(o[OF.partner])[0] || {}).name || 'Walk-in'}</b></span>
          <span className="text-slate-600">Session: {(rel(o[OF.session])[0] || {}).name || '—'}</span>
          <span className="text-slate-600">Cashier: {rel(o[OF.user]).map((u) => u.fullname).join(', ') || '—'}</span>
          {rel(o[OF.preset])[0] && <span className="text-slate-600">Preset: {rel(o[OF.preset])[0].name}</span>}
        </div>
        {(refundOf || refunds.length > 0) && (
          <div className="flex flex-wrap gap-2 items-center text-xs">
            {refundOf && <><span className="text-slate-500">Refund of</span><button onClick={() => onOpen(refundOf.sid)} className="underline text-[#714B67]">{refundOf.name}</button></>}
            {refunds.length > 0 && <><span className="text-slate-500">Refunds:</span>{refunds.map((r) => <button key={r.rowid} onClick={() => onOpen(r.rowid)} className="underline text-[#714B67]">{r[OF.name]} ({money(r[OF.total])})</button>)}</>}
          </div>)}
        {editLines && <div className="text-xs bg-amber-50 text-amber-800 rounded px-3 py-2">This refund is not paid yet. Lower a quantity (or set it to 0 to remove the line) for a partial refund, then pay it out.</div>}

        <div id="pos-receipt" className="bg-white">
          <table className="w-full">
            <thead className="text-xs text-slate-500 uppercase"><tr className="border-b">
              <th className="text-left py-1.5">Product</th><th className="text-right">Qty</th><th className="text-right">Price</th><th className="text-right">Disc</th><th className="text-right">Tax</th><th className="text-right">Total</th></tr></thead>
            <tbody>
              {sortedLines.map((l) => (
                <tr key={l.rowid} className="border-b align-top">
                  <td className="py-1.5">
                    <div className={rel(l[LF.comboParent]).length ? 'pl-4 text-slate-600' : 'font-medium'}>{(rel(l[LF.product])[0] || {}).name || l[LF.name]}</div>
                    {lots[l.rowid] && lots[l.rowid].length > 0 && <div className="text-xs text-slate-500">SN/Lot: {lots[l.rowid].join(', ')}</div>}
                    {l[LF.note] && <div className="text-xs text-slate-500">{l[LF.note]}</div>}
                  </td>
                  <td className="text-right py-1.5 whitespace-nowrap">
                    {editLines ? (
                      <span className="inline-flex gap-1 items-center">
                        <input value={qtyEdit[l.rowid] !== undefined ? qtyEdit[l.rowid] : Math.abs(num(l[LF.qty]))} onChange={(e) => setQtyEdit({ ...qtyEdit, [l.rowid]: e.target.value.replace(/[^\d.]/g, '') })}
                          className="w-14 border rounded px-1 py-0.5 text-right font-mono" />
                        {qtyEdit[l.rowid] !== undefined && <Btn className="!px-2 !py-0.5" disabled={!!busy} onClick={() => saveQty(l)}>✓</Btn>}
                      </span>) : num(l[LF.qty])}
                  </td>
                  <td className="text-right py-1.5 font-mono">{num(l[LF.price]).toFixed(2)}</td>
                  <td className="text-right py-1.5">{num(l[LF.disc]) ? num(l[LF.disc]) + '%' : ''}</td>
                  <td className="text-right py-1.5 font-mono text-slate-500">{num(l[LF.taxAmt]).toFixed(2)}</td>
                  <td className="text-right py-1.5 font-mono">{num(l[LF.total]).toFixed(2)}</td>
                </tr>))}
            </tbody>
          </table>
          <div className="flex justify-end mt-2">
            <div className="w-64 text-sm">
              {[['Untaxed', o[OF.untaxed]], ['Taxes', o[OF.tax]]].map(([k, v]) => <div key={k} className="flex justify-between text-slate-600"><span>{k}</span><span className="font-mono">{money(v)}</span></div>)}
              <div className="flex justify-between font-bold text-base border-t mt-1 pt-1"><span>Total</span><span className="font-mono">{money(total)}</span></div>
              <div className="flex justify-between text-slate-600"><span>Paid</span><span className="font-mono">{money(o[OF.paid])}</span></div>
              {num(o[OF.changeGiven]) > 0 && <div className="flex justify-between text-slate-600"><span>Change given</span><span className="font-mono">{money(o[OF.changeGiven])}</span></div>}
              {Math.abs(due) >= 0.005 && <div className="flex justify-between font-semibold text-rose-600"><span>Balance due</span><span className="font-mono">{money(due)}</span></div>}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <div className="font-semibold mb-1">Payments</div>
            {pays.length === 0 ? <div className="text-slate-400">No payments.</div> : pays.map((p) => (
              <div key={p.rowid} className="flex justify-between border-b py-1"><span>{(rel(p[PF.method])[0] || {}).name || 'Payment'} <span className="text-xs text-slate-400">{String(p[PF.date] || '').slice(0, 16)}{p[PF.ref] ? ' · ' + p[PF.ref] : ''}</span></span><span className="font-mono">{money(p[PF.amount])}</span></div>))}
          </div>
          <div>
            <div className="font-semibold mb-1">Delivery</div>
            <div className={inv ? inv.cls : 'text-slate-400'}>{inv ? inv.label : 'Not created yet'}{rel(o[OF.picking])[0] ? ' · ' + rel(o[OF.picking])[0].name : ''}</div>
            {o[OF.invErr] && <div className="text-xs text-rose-600 mt-1 whitespace-pre-wrap">{o[OF.invErr]}</div>}
            {(o[OF.note] || o[OF.internal]) && <div className="mt-3 text-slate-600">{o[OF.note] && <div>Customer note: {o[OF.note]}</div>}{o[OF.internal] && <div>Internal: {o[OF.internal]}</div>}</div>}
          </div>
        </div>
      </div>

      {pay && (
        <Modal title={(isRefund ? 'Pay out ' : 'Payment for ') + o[OF.name]} onClose={() => setPay(null)} width="max-w-md" z="z-[60]"
          footer={<><Btn onClick={() => setPay(null)}>Cancel</Btn><Btn kind="primary" disabled={!!busy || !num(pay.amount)} onClick={() => doPay(pay.method, (isRefund ? -1 : 1) * Math.abs(num(pay.amount)), pay.ref)}>Record {money((isRefund ? -1 : 1) * Math.abs(num(pay.amount)))}</Btn></>}>
          <div className="p-4 flex flex-col gap-3">
            <div className="text-sm text-slate-600">Balance due <b className="font-mono">{money(due)}</b></div>
            <div className="flex flex-wrap gap-2">{methods.map((m) => (
              <button key={m.id} onClick={() => setPay({ ...pay, method: m })} className={'px-3 py-2 rounded-lg border text-sm font-semibold ' + (pay.method && pay.method.id === m.id ? 'bg-[#714B67] text-white border-[#714B67]' : 'bg-white')}>{m.isCash ? '💵 ' : '💳 '}{m.name}</button>))}</div>
            <label><div className="text-xs text-slate-600 mb-1">Amount</div>
              <input autoFocus inputMode="decimal" value={pay.amount.replace('-', '')} onChange={(e) => setPay({ ...pay, amount: e.target.value.replace(/[^\d.]/g, '') })} className="w-full border rounded-lg px-3 py-2 font-mono text-lg" /></label>
            {!isRefund && pay.method && !pay.method.isCash && num(pay.amount) > Math.abs(due) + 0.001 && <div className="text-xs text-rose-600">Only cash can be more than the balance (to give change).</div>}
            {pay.method && !pay.method.isCash && <label><div className="text-xs text-slate-600 mb-1">Card / payment reference</div>
              <input value={pay.ref} onChange={(e) => setPay({ ...pay, ref: e.target.value })} className="w-full border rounded-lg px-3 py-1.5 text-sm" placeholder="Optional" /></label>}
          </div>
        </Modal>)}
      {notes && (
        <Modal title="Notes" onClose={() => setNotes(null)} width="max-w-md" z="z-[60]"
          footer={<><Btn onClick={() => setNotes(null)}>Cancel</Btn><Btn kind="primary" disabled={!!busy} onClick={saveNotes}>Save</Btn></>}>
          <div className="p-4 flex flex-col gap-3">
            <label><div className="text-xs text-slate-600 mb-1">Customer note (on receipt)</div><textarea rows={2} value={notes.note} onChange={(e) => setNotes({ ...notes, note: e.target.value })} className="w-full border rounded-lg px-3 py-1.5 text-sm" /></label>
            <label><div className="text-xs text-slate-600 mb-1">Internal note</div><textarea rows={2} value={notes.internal} onChange={(e) => setNotes({ ...notes, internal: e.target.value })} className="w-full border rounded-lg px-3 py-1.5 text-sm" /></label>
          </div>
        </Modal>)}
    </Modal>);
}
