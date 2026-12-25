// Sessions module: open a session per POS config, count the opening cash, watch it live,
// then close & reconcile. Runs the existing Nocoly button workflows (Open Session,
// Confirm Opening, Close & Reconcile) so all server-side logic stays the same.
import React, { useEffect, useState } from 'react';
import { getSchema, listRows, getRow, updateRow, runButton, relationRows, relationFull, relEq, waitFor } from '../hap';
import { rel, keysOf, options } from '../lib/fields';
import { Btn, Modal, Spinner, ErrorBox, useUI } from '../ui/kit';
import { useNav } from '../ui/nav';
import { WS } from './ids';

export const SF = {
  name: '6ad9aacb8b55cec05721f232', config: '6ad9aacb8b55cec05721f233', user: '6ad9aacb8b55cec05721f235', state: '6ad9aacb8b55cec05721f236',
  start: '6ad9aacb8b55cec05721f237', stop: '6ad9aacb8b55cec05721f238', openBal: '6ad9aacb8b55cec05721f239', openNotes: '6ad9aacb8b55cec05721f23a',
  closeBal: '6ad9aacb8b55cec05721f23b', closeNotes: '6ad9aacb8b55cec05721f23c', orders: '6ad9d4a68b55cec05721fdf2', payments: '6adae743cf181d9d8633c2c4',
  count: '6adae87f021d1ae0606cf4ec', total: '6adae87f021d1ae0606cf4ed', totalPay: '6adae87f021d1ae0606cf4ee', cash: '6adae87f021d1ae0606cf4ef',
  bank: '6adae8848b55cec057221c85', expected: '6adae8848b55cec057221c86', diff: '6adae8848b55cec057221c87', change: '6ae98f628b55cec05723c524',
};
const CF = { name: '6ad9aab2fe0c0b51fb8e2607', active: '6ad9aab2fe0c0b51fb8e260f', current: '6ad9aae48b55cec05721f25d', error: '6ad9aab2fe0c0b51fb8e2611',
  cashControl: '6ad9aab2fe0c0b51fb8e260e', methods: '6ad9aab2fe0c0b51fb8e260c' };
const BF = { name: '6adaee29fe0c0b51fb8e5467', value: '6adaee29fe0c0b51fb8e5468', configs: '6adaee29fe0c0b51fb8e5469' };
const OF = { name: '6ad9d4a68b55cec05721fdf0', state: '6ad9d4a68b55cec05721fdf7', total: '6ad9d4f8021d1ae0606cd7bb', partner: '6ad9d4a68b55cec05721fdf3', date: '6ad9d4a68b55cec05721fdf5' };
const PF = { method: '6ad9d4d8cf693fce891ab868', amount: '6ad9d4d8cf693fce891ab86a', date: '6ad9d4d8cf693fce891ab86b', order: '6ad9d4d8cf693fce891ab866' };
const BTN = { open: '6ad9ab1dfe0c0b51fb8e2656', confirm: '6ad9aaf78b55cec05721f26a', close: '6adae8d2021d1ae0606cf4fe' };
export const SK = { opening: 'ab9d3a90-45c9-4508-b444-6922c05130b9', inProgress: '6d774597-6396-4d6e-9640-ee4fe3cd1ac6', closing: '9696c732-9a76-476c-bfb8-f591cad6e04d' };
const ORDER_NEW = 'b73e3f4d-9bc6-4012-8061-3d36df953cff';

const num = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const money = (n) => 'RM ' + (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const STATE_CLS = { [SK.opening]: 'bg-sky-100 text-sky-800', [SK.inProgress]: 'bg-emerald-100 text-emerald-800', [SK.closing]: 'bg-amber-100 text-amber-800' };

export default function Sessions() {
  const { toast } = useUI();
  const { go } = useNav();
  const [schema, setSchema] = useState(null);
  const [data, setData] = useState({ loading: true, error: '', configs: [], sessions: [] });
  const [busy, setBusy] = useState({});
  const [dialog, setDialog] = useState(null);
  const [detail, setDetail] = useState(null);

  const stateLabel = (k) => ((schema && options(schema.byId[SF.state]).find((o) => o.key === k)) || {}).value || '—';
  const closedKey = schema ? ((options(schema.byId[SF.state]).find((o) => /closed/i.test(o.value)) || {}).key || '') : '';

  async function load() {
    setData((d) => ({ ...d, loading: true, error: '' }));
    try {
      const [s, cs] = await Promise.all([getSchema(WS.sessions), getSchema(WS.configs)]);
      setSchema(s);
      const [cfgList, sesList] = await Promise.all([listRows({ worksheetId: WS.configs, viewId: cs.viewId, pageSize: 100 }),
        listRows({ worksheetId: WS.sessions, viewId: s.viewId, pageSize: 50, sortId: 'ctime', isAsc: false })]);
      const full = async (ws, rows) => { const out = []; for (let i = 0; i < rows.length; i += 8) out.push(...(await Promise.all(rows.slice(i, i + 8).map((r) => getRow(ws, r.rowid).then((x) => x.row))))); return out; };
      const [configs, sessions] = await Promise.all([full(WS.configs, cfgList.rows), full(WS.sessions, sesList.rows)]);
      sessions.sort((a, b) => String(b.ctime).localeCompare(String(a.ctime)));
      setData({ loading: false, error: '', configs, sessions });
    } catch (e) { setData({ loading: false, error: e.message || String(e), configs: [], sessions: [] }); }
  }
  useEffect(() => { load(); }, []);

  const liveFor = (cfgId) => data.sessions.find((s) => (rel(s[SF.config])[0] || {}).sid === cfgId && keysOf(s[SF.state])[0] !== closedKey);
  const setB = (id, v) => setBusy((b) => ({ ...b, [id]: v }));

  async function openSession(cfg) {
    setB(cfg.rowid, 'Opening…');
    try {
      const before = new Set(data.sessions.map((s) => s.rowid));
      await runButton(WS.configs, cfg.rowid, BTN.open);
      const found = await waitFor(async () => {
        const r = await listRows({ worksheetId: WS.sessions, viewId: schema.viewId, filterControls: [relEq(SF.config, cfg.rowid)], pageSize: 20 });
        const hit = r.rows.find((x) => !before.has(x.rowid) || keysOf(x[SF.state])[0] === SK.opening);
        if (hit) return (await getRow(WS.sessions, hit.rowid)).row;
        const c = (await getRow(WS.configs, cfg.rowid)).row;
        if (c[CF.error] && c.utime !== cfg.utime) throw Object.assign(new Error(c[CF.error]), { stop: true });
        return null;
      }, { tries: 15 });
      if (!found) {
        const c = (await getRow(WS.configs, cfg.rowid)).row;
        throw new Error(c[CF.error] || 'No new session appeared. Check the POS Configuration.');
      }
      await load();
      if (keysOf(found[SF.state])[0] === SK.opening) setDialog({ mode: 'open', session: found, config: cfg });
      else toast('Session ' + found[SF.name] + ' is already open', 'success');
    } catch (e) { toast(e.message || String(e), 'error'); await load(); }
    finally { setB(cfg.rowid, ''); }
  }

  async function confirmOpening(ses, amount, notes) {
    await updateRow(WS.sessions, ses.rowid, [{ controlId: SF.openBal, type: 8, value: String(r2(amount)) }, { controlId: SF.openNotes, type: 2, value: notes || '' }]);
    await runButton(WS.sessions, ses.rowid, BTN.confirm);
    const ok = await waitFor(async () => keysOf((await getRow(WS.sessions, ses.rowid)).row[SF.state])[0] === SK.inProgress, { tries: 15 });
    if (!ok) throw new Error('The session did not move to In Progress. Try again or check the session record.');
    toast('Session ' + ses[SF.name] + ' is open. Happy selling!', 'success');
  }

  async function startClose(ses, cfg) {
    setB(ses.rowid, 'Checking…');
    try {
      const orders = await relationFull(WS.sessions, SF.orders, ses.rowid, WS.orders);
      const drafts = orders.filter((o) => keysOf(o[OF.state])[0] === ORDER_NEW);
      const fresh = (await getRow(WS.sessions, ses.rowid)).row;
      setDialog({ mode: 'close', session: fresh, config: cfg, drafts });
    } catch (e) { toast(e.message || String(e), 'error'); }
    finally { setB(ses.rowid, ''); }
  }
  async function closeSession(ses, amount, notes) {
    await updateRow(WS.sessions, ses.rowid, [{ controlId: SF.closeBal, type: 8, value: String(r2(amount)) }, { controlId: SF.closeNotes, type: 2, value: notes || '' }]);
    await runButton(WS.sessions, ses.rowid, BTN.close);
    const row = await waitFor(async () => { const r = (await getRow(WS.sessions, ses.rowid)).row; return keysOf(r[SF.state])[0] === closedKey ? r : null; }, { tries: 20 });
    if (!row) throw new Error('The session was not closed. If orders are still in draft, finish or cancel them first.');
    toast('Session ' + ses[SF.name] + ' closed. Difference ' + money(row[SF.diff]), 'success');
    return row;
  }

  if (data.loading && !data.configs.length) return <Spinner text="Loading sessions…" />;
  if (data.error) return <ErrorBox error={data.error} onRetry={load} />;

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-5 pt-4 pb-3 flex items-center gap-3">
        <div className="mr-auto"><div className="text-lg font-semibold">Sessions</div><div className="text-xs text-slate-500">Open, run and close a cash session for each shop</div></div>
        <Btn onClick={load} title="Reload">{data.loading ? '…' : '⟳'}</Btn>
      </div>
      <div className="px-5 grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
        {data.configs.length === 0 && <div className="text-sm text-slate-500">No POS Configurations yet. Create one under Configuration → POS Configs.</div>}
        {data.configs.map((cfg) => {
          const s = liveFor(cfg.rowid); const st = s ? keysOf(s[SF.state])[0] : '';
          const inactive = cfg[CF.active] !== '1';
          return (
            <div key={cfg.rowid} className="bg-white border rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><div className="font-semibold truncate">{cfg[CF.name]}</div>
                  <div className="text-xs text-slate-500">{rel(cfg[CF.methods]).map((m) => m.name).join(', ') || <span className="text-rose-600">No payment methods</span>}</div></div>
                {s ? <span className={'text-xs px-2 py-0.5 rounded-full whitespace-nowrap ' + (STATE_CLS[st] || 'bg-slate-100')}>{stateLabel(st)}</span>
                  : <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{inactive ? 'Inactive' : 'No open session'}</span>}
              </div>
              {s && (
                <div onClick={() => setDetail(s)} className="cursor-pointer rounded-lg bg-slate-50 hover:bg-slate-100 p-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                  <span className="text-slate-500">Session</span><span className="font-medium">{s[SF.name]}</span>
                  <span className="text-slate-500">Opened</span><span>{String(s[SF.start] || '—').slice(0, 16)}</span>
                  <span className="text-slate-500">Orders</span><span>{num(s[SF.count])}</span>
                  <span className="text-slate-500">Sales</span><span className="font-mono">{money(s[SF.total])}</span>
                  <span className="text-slate-500">Cash in drawer</span><span className="font-mono">{money(s[SF.expected])}</span>
                </div>)}
              {cfg[CF.error] && !s && <div className="text-xs text-rose-600 bg-rose-50 rounded px-2 py-1">{cfg[CF.error]}</div>}
              <div className="flex gap-2 mt-auto">
                {!s && <Btn kind="primary" className="flex-1" disabled={inactive || !!busy[cfg.rowid]} onClick={() => openSession(cfg)}>{busy[cfg.rowid] || 'Open session'}</Btn>}
                {st === SK.opening && <Btn kind="primary" className="flex-1" onClick={() => setDialog({ mode: 'open', session: s, config: cfg })}>Count cash & start</Btn>}
                {st === SK.inProgress && <>
                  <Btn kind="primary" className="flex-1" onClick={() => go('register')}>Go to register</Btn>
                  <Btn disabled={!!busy[s.rowid]} onClick={() => startClose(s, cfg)}>{busy[s.rowid] || 'Close & reconcile'}</Btn></>}
                {s && st !== SK.opening && st !== SK.inProgress && <Btn className="flex-1" onClick={() => setDetail(s)}>View session</Btn>}
              </div>
            </div>);
        })}
      </div>

      <div className="px-5 pt-6 pb-2 text-sm font-semibold text-slate-600">History</div>
      <div className="px-5 pb-6">
        <div className="bg-white border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide"><tr>
              {['Session', 'Shop', 'Status', 'Opened', 'Closed', 'Orders', 'Sales', 'Difference'].map((h, i) => <th key={h} className={'px-3 py-2 font-semibold ' + (i >= 5 ? 'text-right' : 'text-left')}>{h}</th>)}</tr></thead>
            <tbody>
              {data.sessions.length === 0 && <tr><td colSpan={8} className="px-3 py-8 text-center text-slate-400">No sessions yet.</td></tr>}
              {data.sessions.map((s) => { const st = keysOf(s[SF.state])[0]; return (
                <tr key={s.rowid} onClick={() => setDetail(s)} className="border-t hover:bg-slate-50 cursor-pointer">
                  <td className="px-3 py-2 font-medium">{s[SF.name]}</td>
                  <td className="px-3 py-2 text-slate-600">{(rel(s[SF.config])[0] || {}).name || '—'}</td>
                  <td className="px-3 py-2"><span className={'text-xs px-2 py-0.5 rounded-full ' + (STATE_CLS[st] || 'bg-slate-100 text-slate-600')}>{stateLabel(st)}</span></td>
                  <td className="px-3 py-2 text-slate-600">{String(s[SF.start] || '—').slice(0, 16)}</td>
                  <td className="px-3 py-2 text-slate-600">{String(s[SF.stop] || '—').slice(0, 16)}</td>
                  <td className="px-3 py-2 text-right">{num(s[SF.count])}</td>
                  <td className="px-3 py-2 text-right font-mono">{money(s[SF.total])}</td>
                  <td className={'px-3 py-2 text-right font-mono ' + (s[SF.diff] && Math.abs(num(s[SF.diff])) >= 0.01 ? 'text-rose-600' : '')}>{s[SF.diff] === '' || s[SF.diff] === undefined ? '—' : money(s[SF.diff])}</td>
                </tr>); })}
            </tbody>
          </table>
        </div>
      </div>

      {dialog && dialog.mode === 'open' && <CashCount title={'Open ' + dialog.session[SF.name] + ' · ' + dialog.config[CF.name]} configId={dialog.config.rowid}
        intro="Count the cash in the drawer before the first sale." confirmText="Start session" onClose={() => setDialog(null)}
        onConfirm={async (amt, notes) => { await confirmOpening(dialog.session, amt, notes); setDialog(null); load(); }} />}
      {dialog && dialog.mode === 'close' && <CashCount title={'Close ' + dialog.session[SF.name] + ' · ' + dialog.config[CF.name]} configId={dialog.config.rowid}
        session={dialog.session} drafts={dialog.drafts} confirmText="Close & reconcile" danger onClose={() => setDialog(null)}
        onConfirm={async (amt, notes) => { const row = await closeSession(dialog.session, amt, notes); setDialog(null); await load(); setDetail(row); }} />}
      {detail && <SessionDetail session={detail} stateLabel={stateLabel} onClose={() => setDetail(null)} />}
    </div>);
}

// Cash count by denomination (Coins & Bills linked to the config), or a typed total.
function CashCount({ title, configId, intro, session, drafts, confirmText, danger, onConfirm, onClose }) {
  const { toast, confirm } = useUI();
  const [bills, setBills] = useState(null);
  const [qty, setQty] = useState({});
  const [typed, setTyped] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const s = await getSchema(WS.bills);
        let r = await listRows({ worksheetId: WS.bills, viewId: s.viewId, filterControls: [relEq(BF.configs, configId)], pageSize: 100 });
        if (!r.rows.length) r = await listRows({ worksheetId: WS.bills, viewId: s.viewId, pageSize: 100 });
        setBills(r.rows.map((b) => ({ id: b.rowid, name: b[BF.name], value: num(b[BF.value]) })).filter((b) => b.value > 0).sort((a, b) => b.value - a.value));
      } catch (e) { setBills([]); }
    })();
  }, [configId]);
  const counted = r2((bills || []).reduce((a, b) => a + b.value * (num(qty[b.id]) || 0), 0));
  const useTyped = typed !== '';
  const total = useTyped ? r2(num(typed)) : counted;
  const expected = session ? num(session[SF.expected]) : null;
  const diff = expected !== null ? r2(total - expected) : null;
  const blocked = drafts && drafts.length > 0;

  async function go() {
    if (blocked) return;
    if (diff !== null && Math.abs(diff) >= 0.01 && !(await confirm({ title: 'Cash difference', message: 'Counted ' + money(total) + ' but expected ' + money(expected) + ' (' + (diff > 0 ? '+' : '') + money(diff) + ').\nClose the session with this difference?', okText: 'Close anyway', danger: true }))) return;
    if (danger && diff !== null && Math.abs(diff) < 0.01 && !(await confirm({ message: 'Close this session? All paid orders will be posted.', okText: 'Close session' }))) return;
    setBusy(true);
    try { await onConfirm(total, notes); } catch (e) { toast(e.message || String(e), 'error'); } finally { setBusy(false); }
  }

  return (
    <Modal title={title} onClose={busy ? null : onClose} width="max-w-xl"
      footer={<><Btn onClick={onClose} disabled={busy}>Cancel</Btn><Btn kind={danger ? 'danger' : 'primary'} onClick={go} disabled={busy || blocked}>{busy ? 'Working…' : confirmText}</Btn></>}>
      <div className="p-4 flex flex-col gap-4">
        {intro && <div className="text-sm text-slate-600">{intro}</div>}
        {blocked && (
          <div className="bg-rose-50 text-rose-700 rounded-lg p-3 text-sm">
            <div className="font-semibold mb-1">{drafts.length} order(s) are still unpaid in this session</div>
            <div>Finish or cancel them before closing: {drafts.map((o) => o[OF.name]).join(', ')}</div>
          </div>)}
        {session && (
          <div className="grid grid-cols-3 gap-2 text-sm">
            {[['Opening cash', session[SF.openBal]], ['Cash received', session[SF.cash]], ['Change given', session[SF.change]], ['Card / bank', session[SF.bank]], ['Total sales', session[SF.total]], ['Expected in drawer', session[SF.expected]]].map(([k, v]) => (
              <div key={k} className={'rounded-lg p-2 ' + (k === 'Expected in drawer' ? 'bg-[#714B67]/10' : 'bg-slate-50')}><div className="text-xs text-slate-500">{k}</div><div className="font-mono font-semibold">{money(v)}</div></div>))}
          </div>)}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Count by coins & bills</div>
          {bills === null ? <div className="text-sm text-slate-400">Loading denominations…</div> : bills.length === 0 ? <div className="text-sm text-slate-400">No Coins & Bills set up. Type the total below.</div> : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {bills.map((b) => (
                <label key={b.id} className={'flex items-center gap-2 border rounded-lg px-2 py-1.5 ' + (useTyped ? 'opacity-40' : '')}>
                  <span className="text-sm w-16 shrink-0 font-medium">{b.name || money(b.value)}</span>
                  <span className="text-slate-400 text-xs">×</span>
                  <input inputMode="numeric" disabled={useTyped} value={qty[b.id] || ''} onChange={(e) => setQty({ ...qty, [b.id]: e.target.value.replace(/\D/g, '') })} className="w-full border rounded px-2 py-1 text-sm font-mono text-right" placeholder="0" />
                </label>))}
            </div>)}
        </div>
        <div className="flex items-end gap-3">
          <label className="flex-1"><div className="text-xs font-medium text-slate-600 mb-1">Or type the total</div>
            <input inputMode="decimal" value={typed} onChange={(e) => setTyped(e.target.value.replace(/[^\d.]/g, ''))} placeholder={counted ? String(counted) : '0.00'} className="w-full border rounded-lg px-3 py-1.5 text-sm font-mono" /></label>
          <div className="text-right"><div className="text-xs text-slate-500">Counted</div><div className="text-2xl font-bold font-mono">{money(total)}</div></div>
        </div>
        {diff !== null && <div className={'text-sm rounded-lg px-3 py-2 ' + (Math.abs(diff) < 0.01 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800')}>
          {Math.abs(diff) < 0.01 ? 'Drawer matches the expected cash.' : 'Difference ' + (diff > 0 ? '+' : '') + money(diff) + (diff > 0 ? ' (more than expected)' : ' (short)')}</div>}
        <label><div className="text-xs font-medium text-slate-600 mb-1">Notes</div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full border rounded-lg px-3 py-1.5 text-sm" placeholder="Optional" /></label>
      </div>
    </Modal>);
}

function SessionDetail({ session, stateLabel, onClose }) {
  const [s, setS] = useState(session);
  const [orders, setOrders] = useState(null);
  const [pays, setPays] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const [row, os, ps] = await Promise.all([getRow(WS.sessions, session.rowid), relationFull(WS.sessions, SF.orders, session.rowid, WS.orders), relationFull(WS.sessions, SF.payments, session.rowid, WS.payments)]);
        setS(row.row); setOrders(os); setPays(ps);
      } catch (e) { setErr(e.message || String(e)); }
    })();
  }, [session.rowid]);
  const byMethod = {};
  (pays || []).forEach((p) => { const m = (rel(p[PF.method])[0] || {}).name || 'Other'; byMethod[m] = r2((byMethod[m] || 0) + num(p[PF.amount])); });
  const stat = (k, v, strong) => <div className={'rounded-lg p-2 ' + (strong ? 'bg-[#714B67]/10' : 'bg-slate-50')}><div className="text-xs text-slate-500">{k}</div><div className="font-mono font-semibold">{v}</div></div>;
  return (
    <Modal title={'Session ' + s[SF.name]} onClose={onClose} width="max-w-3xl" footer={<><Btn onClick={() => window.print()}>🖨 Print</Btn><Btn kind="primary" onClick={onClose}>Close</Btn></>}>
      <div id="pos-receipt" className="p-4 flex flex-col gap-4 text-sm">
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-slate-600">
          <span><b className="text-slate-800">{(rel(s[SF.config])[0] || {}).name}</b></span>
          <span>Status: {stateLabel(keysOf(s[SF.state])[0])}</span>
          <span>Opened: {String(s[SF.start] || '—').slice(0, 16)}</span>
          <span>Closed: {String(s[SF.stop] || '—').slice(0, 16)}</span>
          <span>By: {rel(s[SF.user]).map((u) => u.fullname).join(', ') || '—'}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {stat('Orders', num(s[SF.count]))}{stat('Total sales', money(s[SF.total]))}{stat('Cash received', money(s[SF.cash]))}{stat('Card / bank', money(s[SF.bank]))}
          {stat('Opening cash', money(s[SF.openBal]))}{stat('Change given', money(s[SF.change]))}{stat('Expected cash', money(s[SF.expected]), true)}
          {stat('Counted / difference', s[SF.closeBal] === '' || s[SF.closeBal] === undefined ? '—' : money(s[SF.closeBal]) + ' / ' + money(s[SF.diff]), true)}
        </div>
        {(s[SF.openNotes] || s[SF.closeNotes]) && <div className="text-slate-600">{s[SF.openNotes] && <div>Opening note: {s[SF.openNotes]}</div>}{s[SF.closeNotes] && <div>Closing note: {s[SF.closeNotes]}</div>}</div>}
        {err && <div className="text-rose-600">{err}</div>}
        <div>
          <div className="font-semibold mb-1">Payments by method</div>
          {pays === null ? <div className="text-slate-400">Loading…</div> : Object.keys(byMethod).length === 0 ? <div className="text-slate-400">No payments.</div> :
            Object.entries(byMethod).map(([m, v]) => <div key={m} className="flex justify-between border-b py-1"><span>{m}</span><span className="font-mono">{money(v)}</span></div>)}
        </div>
        <div>
          <div className="font-semibold mb-1">Orders</div>
          {orders === null ? <div className="text-slate-400">Loading…</div> : orders.length === 0 ? <div className="text-slate-400">No orders.</div> : (
            <table className="w-full"><tbody>
              {orders.slice().sort((a, b) => String(a[OF.name]).localeCompare(String(b[OF.name]))).map((o) => (
                <tr key={o.rowid} className="border-b"><td className="py-1">{o[OF.name]}</td><td className="py-1 text-slate-500">{String(o[OF.date] || '').slice(0, 16)}</td>
                  <td className="py-1 text-slate-500">{(rel(o[OF.partner])[0] || {}).name || ''}</td>
                  <td className="py-1 text-right font-mono">{money(o[OF.total])}</td></tr>))}
            </tbody></table>)}
        </div>
      </div>
    </Modal>);
}
