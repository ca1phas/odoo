// Opening Control and Closing Register: the drawer counted by coins and notes, or as a sum. Both write what the app's own buttons "Confirm
// Opening" and "Close & Reconcile" ask for and press them, as the shop's till does; the workflows behind them do the rest.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../ui/Icon.js';
import { Dialog, Problem, Spin, cx, useDeck } from '../../ui/kit.js';
import { record, search, useLoad, write } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { has, isOn, links, money, num, text } from '../../hap/format.js';
import { buttonsOf, run, saveWizard } from '../../hap/buttons.js';
import { changed, sleep } from '../../hap/api.js';
import { LIVE, UNPAID } from '../pos.js';
import { CSS as TABLE, Money, at, linkOf, say } from './posParts.js';

const CSS = `${TABLE}.dk-dialog-body>style+.pos-field{margin-top:0}.pos-sum{width:150px;text-align:right}.pos-count{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:6px 18px;margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:var(--radius)}.pos-count label{display:flex;align-items:center;justify-content:space-between;gap:8px}.pos-count input{width:76px;text-align:right}.pos-field{display:grid;gap:4px;margin-top:12px}.pos-field>b{font-weight:500}
.pos-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.pos-eq{color:var(--action)}.pos-foot{margin-right:auto;color:var(--muted);display:inline-flex;align-items:center;gap:8px}.dk-dialog .pos-t{margin-bottom:6px}.pos-t td .dk-in{min-height:28px;padding:2px 8px}`;
const R = (x) => Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100 + 0; const digits = (v) => v.replace(/[^0-9]/g, ''); const amount = (v) => v.replace(/[^0-9.]/g, ''); /* 1,234.50 is 1234.50 */ const signed = (v) => v.replace(/[^0-9.-]/g, '').replace(/(?!^)-/g, ''); // a card can end below zero, after refunds
const stateOf = (s, r) => say(s, r, 'Status');
// asked anew each time: searchAll keeps its answers for half a minute, too long for a drawer
async function fresh(q) { const rows = []; for (let page = 1; page < 30; page++) { const r = await search({ ...q, page, size: 200 }); rows.push(...r.rows); if (rows.length >= r.total || !r.rows.length) break; } return { rows }; }

export async function liveSession(shopId) { // the session a shop has open, the newest first
  const s = await getSchema('Sessions'); const r = await search({ ws: 'Sessions', domain: [['POS Configuration', '=', shopId], ...LIVE], sort: [{ f: 'Session ID', desc: true }], fields: ['Session ID', 'Status', 'POS Configuration'] }); const x = r.rows[0]; return x ? { id: x.rowid, name: say(s, x, 'Session ID'), state: stateOf(s, x) } : null;
}
async function until(fn, secs) { const t0 = Date.now(); while (Date.now() - t0 < secs * 1000) { try { const v = await fn(); if (v) return v; } catch (e) { if (e.stop) throw e; } await sleep(1000); } return null; }
const pressable = async (schema, id, name) => { const b = (await buttonsOf(schema, id)).find((x) => x.name === name); if (!b) throw new Error(`“${name}” is not possible now. Refresh the page and look at the session again.`); return b; };
const cellOf = (s, n, v) => { const c = field(s, n); return { controlId: c.id, controlName: c.name, type: c.type, value: v }; };
// Opens a session for a shop that has none. One request a shop, however often the window is drawn.
const asked = new Map();
function start(shop) {
  if (asked.has(shop.id)) return asked.get(shop.id);
  const p = (async () => {
    const old = await liveSession(shop.id); if (old) return old; const s = await getSchema('POS Configs'); await run(await pressable(s, shop.id, 'Open Session'), s, shop.id); changed(s.id);
    const now = await until(() => liveSession(shop.id), 25); if (now) return now; const r = await record(s.id, shop.id); throw new Error(say(s, r, 'Last Validation Error') || 'No session was opened. Your notices in the app say why.');
  })();
  asked.set(shop.id, p); p.finally(() => setTimeout(() => asked.delete(shop.id), 3000)).catch(() => {}); return p;
}
async function coinsOf(shopId) { // what belongs to no shop counts for all
  const s = await getSchema('Coins & Bills'); const r = await fresh({ ws: 'Coins & Bills', fields: ['Denomination Name', 'Denomination Value', 'Linked POS Terminals'] }); const own = field(s, 'Linked POS Terminals');
  return r.rows.filter((x) => { const l = links(x[own.id]); return !has(x[own.id]) || (Number(x[own.id]) === 0) || l.some((y) => y.id === shopId); }).map((x) => ({ id: x.rowid, name: say(s, x, 'Denomination Name'), value: num(at(s, x, 'Denomination Value')) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
}
const sumOfCoins = (coins, n) => R(coins.reduce((a, c) => a + c.value * num(n[c.id]), 0));
// the count stands in the session's note, as the till writes it
const noteWith = (note, coins, n) => { const some = coins.filter((c) => num(n[c.id])); const own = String(note || '').replace(/\n?Cash count:[\s\S]*$/, '').trim(); return some.length ? [own, `Cash count:\n${some.map((c) => `${num(n[c.id])} x ${c.name}`).join('\n')}\nTotal: ${money(sumOfCoins(coins, n))}`].filter(Boolean).join('\n') : own; };
function Coins({ coins, n, set, off }) {
  return coins.length ? <div className="pos-count">{coins.map((c) => <label key={c.id}><span>{c.name}</span><input className="dk-in small" inputMode="numeric" placeholder="0" disabled={off} value={n[c.id] || ''} aria-label={`How many ${c.name}`} onChange={(e) => set({ ...n, [c.id]: digits(e.target.value) })} /></label>)}</div> : <p className="muted">No coins or notes are set up for this shop. Type the sum. They are kept under Configuration, Coins/Bills.</p>;
}
const Gap = ({ v }) => <span className={cx(v ? 'late' : 'good')}>{v > 0 ? '+' : ''}{money(v)}</span>;

// ---------- opening ----------
export function OpenRegister({ shop, onClose, onOpened }) {
  const { notify, confirm } = useDeck(); const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const [st, setSt] = useState({ busy: 'Opening a session…', error: null }); const [d, setD] = useState(null); const [sum, setSum] = useState(''); const [n, setN] = useState(null); const [note, setNote] = useState('');
  useEffect(() => { (async () => {
    try {
      const live = await start(shop); if (!alive.current) return; if (live.state === 'In Progress') { onOpened(live); return; } if (live.state !== 'Opening Control') throw new Error(`Session ${live.name} is being closed. Finish that first.`);
      const s = await getSchema('Sessions'); const [r, coins] = await Promise.all([record(s.id, live.id), coinsOf(shop.id).catch(() => [])]); if (!alive.current) return; setD({ s, r, coins, live }); setNote(at(s, r, 'Opening Notes') || ''); setSt({ busy: '', error: null });
    } catch (e) { if (alive.current) setSt({ busy: '', error: e }); }
  })(); }, []); // eslint-disable-line
  const go = async () => {
    if (sum === '') { notify('Count the cash in the drawer first. An empty drawer is 0.', 'warning'); return; } setSt({ busy: 'Opening the register…', error: null });
    try {
      const b = await pressable(d.s, d.live.id, 'Confirm Opening'); await saveWizard(b, d.s, d.live.id, [cellOf(d.s, 'Opening Cash Counted', String(R(num(sum)))), cellOf(d.s, 'Opening Notes', noteWith(note, d.coins, n || {}))]);
      const ok = await until(async () => { const r = await record(d.s.id, d.live.id); return stateOf(d.s, r) === 'In Progress' ? r : null; }, 30); if (!ok) throw new Error('The session is not open yet. Try again in a moment.'); changed(d.s.id); if (alive.current) onOpened({ ...d.live, state: 'In Progress' });
    } catch (e) { if (alive.current) { setSt({ busy: '', error: null }); notify(e.message, 'danger', 'Opening Control'); } }
  };
  const drop = async () => {
    if (!(await confirm({ title: 'Cancel Session', text: `Cancel session ${d.live.name}? It is removed, and the shop can open a new one.`, ok: 'Cancel Session', no: 'Keep it' }))) return; setSt({ busy: 'Cancelling the session…', error: null });
    try { await run(await pressable(d.s, d.live.id, 'Cancel Session'), d.s, d.live.id); await until(async () => !(await liveSession(shop.id)), 20); changed(d.s.id); if (alive.current) onClose(); } catch (e) { if (alive.current) setSt({ busy: '', error: null }); notify(e.message, 'danger', 'Cancel Session'); }
  };
  const off = !!st.busy; const last = d && at(d.s, d.r, 'Opening Cash Expected');
  return (
    <Dialog title={`Opening Control: ${shop.name}`} size="sm" onClose={off ? undefined : onClose} footer={<>{off && d && <span className="pos-foot"><Spin size={14} /> {st.busy}</span>}<button type="button" className="dk-btn primary" disabled={!d || off} onClick={go}>Open Register</button>{d && <button type="button" className="dk-btn second" disabled={off} onClick={drop}>Cancel Session</button>}<button type="button" className="dk-btn" disabled={off && !!d} onClick={onClose}>Discard</button></>}>
      <style>{CSS}</style>{st.error ? <Problem error={st.error} /> : !d ? <p className="pos-line"><Spin size={16} /> {st.busy}</p> : (<>
        <div className="pos-field"><b>Opening cash</b><span className="pos-line">RM <input className="dk-in pos-sum" autoFocus inputMode="decimal" disabled={off} value={sum} placeholder="0.00" onChange={(e) => { setSum(amount(e.target.value)); setN(null); }} onKeyDown={(e) => e.key === 'Enter' && go()} />
          <button type="button" className="dk-btn second" disabled={off} aria-expanded={!!n} onClick={() => { setN(n ? null : {}); if (!n) setSum(''); }}><Icon name="list" size={13} /> Coins/Bills</button></span></div>
        {n && <Coins coins={d.coins} n={n} off={off} set={(x) => { setN(x); setSum(sumOfCoins(d.coins, x).toFixed(2)); }} />}
        {has(last) && <p className="muted">The last closing left <Money v={last} />.{sum !== '' && R(num(sum) - num(last)) !== 0 && <> Difference: <Gap v={R(num(sum) - num(last))} /></>}</p>}
        <label className="pos-field"><b>Opening note</b><textarea className="dk-in" rows={2} disabled={off} value={note} placeholder="Add an opening note..." onChange={(e) => setNote(e.target.value)} /></label></>)}
    </Dialog>);
}

// ---------- closing ----------
async function readClosing(id, s) {
  const r = await record(s.id, id); const shop = linkOf(s, r, 'POS Configuration'); const by = [['Session', '=', id]];
  const [so, sp, sc, sm, sh] = await Promise.all(['POS Orders', 'POS Payments', 'Counted by Method', 'Cash Moves', 'POS Configs'].map((x) => getSchema(x).catch(() => null)));
  const all = (ws, x, fields) => (x ? fresh({ ws, domain: by, fields }).then((y) => y.rows) : []);
  const [open, pays, counts, moves, cfg, coins, buttons] = await Promise.all([fresh({ ws: 'POS Orders', domain: [...by, ...UNPAID], fields: ['Order Reference', 'Total'] }).then((y) => y.rows), all('POS Payments', sp, ['Payment Method', 'Amount', 'Payment Type']), all('Counted by Method', sc, ['Payment Method', 'Expected', 'Counted', 'Name']), all('Cash Moves', sm, ['Reason', 'Type', 'Amount']).catch(() => []), shop ? record('POS Configs', shop.id).catch(() => null) : null, coinsOf(shop && shop.id).catch(() => []), buttonsOf(s, id)]);
  const took = {}; pays.forEach((p) => { const m = linkOf(sp, p, 'Payment Method'); if (m) { took[m.id] = took[m.id] || { name: m.name, sum: 0, kind: say(sp, p, 'Payment Type') }; took[m.id].sum = R(took[m.id].sum + num(at(sp, p, 'Amount'))); } });
  const rows = counts.map((c) => { const m = linkOf(sc, c, 'Payment Method') || {}; const v = at(sc, c, 'Counted'); return { id: c.rowid, method: m.id, name: m.name || say(sc, c, 'Name'), expected: (took[m.id] || {}).sum || 0, was: has(v) ? num(v).toFixed(2) : '' }; });
  const g = (n) => num(at(s, r, n)); const limit = cfg && sh && isOn(at(sh, cfg, 'Set Maximum Difference')) ? Math.abs(num(at(sh, cfg, 'Authorized Difference'))) : null;
  return { r, id, name: say(s, r, 'Session ID'), state: stateOf(s, r), shop, limit, coins, counts: rows, orders: { n: g('Orders Count'), sum: g('Total Sales') }, expected: g('Expected Cash in Drawer'), counted: at(s, r, 'Closing Cash Counted'), note: at(s, r, 'Closing Notes') || '',
    drawer: [['Opening', g('Opening Cash Counted')], ['Cash received', g('Cash Payments Received')], ['Change given', -g('Change Given')]].filter(([, v], i) => !i || v).concat(moves.map((m) => [`${say(sm, m, 'Type')}: ${say(sm, m, 'Reason')}`, (say(sm, m, 'Type') === 'Cash Out' ? -1 : 1) * num(at(sm, m, 'Amount'))])),
    others: Object.entries(took).filter(([m, x]) => x.kind !== 'Cash' && !rows.some((c) => c.method === m)).map(([, x]) => x), open: open.map((o) => ({ id: o.rowid, name: say(so, o, 'Order Reference') })), mayClose: buttons.some((b) => b.name === 'Close & Reconcile'), mayAccept: buttons.some((b) => b.name === 'Accept Difference & Close') };
}
export function CloseRegister({ sessionId, onClose, onClosed }) {
  const { notify, confirm, openRecord, openAction } = useDeck(); const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const got = useLoad(async () => { const s = await getSchema('Sessions'); return { s, ...(await readClosing(sessionId, s)) }; }, ['pos-close', sessionId], { live: false }); const d = got.data;
  const [sum, setSum] = useState(''); const [n, setN] = useState(null); const [bank, setBank] = useState({}); const [note, setNote] = useState(''); const [busy, setBusy] = useState(''); const first = useRef('');
  useEffect(() => { if (!d || first.current === d.state) return; first.current = d.state; setNote(d.note); setBank(Object.fromEntries(d.counts.map((c) => [c.id, c.was]))); if (d.state === 'Closing Control' && has(d.counted)) setSum(num(d.counted).toFixed(2)); }, [d]);
  const gaps = useMemo(() => (d ? [sum === '' ? null : R(num(sum) - d.expected), ...d.counts.map((c) => (!bank[c.id] ? null : R(num(bank[c.id]) - c.expected)))] : []), [d, sum, bank]); const off = gaps.filter(Boolean); const beyond = d && d.limit !== null && off.some((x) => Math.abs(x) > d.limit + 1e-6); const over = beyond && d.state === 'Closing Control';
  const finish = async (accept) => {
    if (sum === '') { notify('Count the cash in the drawer first. An empty drawer is 0.', 'warning'); return; }
    if (off.length && !accept && !(await confirm({ title: 'Payments Difference', text: 'The money counted doesn\'t match what we expected. Want to log the difference for the books?', more: `Difference: ${off.map((x) => (x > 0 ? '+' : '') + money(x)).join(', ')}`, ok: 'Proceed Anyway', no: 'Discard' }))) return;
    setBusy('Closing the session…'); const { s } = d;
    try { const live = await record(s.id, d.id); if (R(num(at(s, live, 'Expected Cash in Drawer'))) !== R(d.expected)) { setBusy(''); got.reload(); notify('Something was sold or moved since this window was opened. Look at the expected cash again.', 'warning', 'Closing Register'); return; } } catch (e) { setBusy(''); notify(e.message, 'danger', 'Closing Register'); return; }
    const cells = [cellOf(s, 'Closing Cash Counted', String(R(num(sum)))), cellOf(s, 'Closing Notes', noteWith(note, d.coins, n || {}))]; const was = d.state;
    try {
      const sc = await getSchema('Counted by Method').catch(() => null); for (const c of d.counts) if ((bank[c.id] || '') !== c.was) await write('Counted by Method', c.id, [cellOf(sc, 'Counted', bank[c.id] ? String(num(bank[c.id])) : '')]);
      const b = await pressable(s, d.id, accept ? 'Accept Difference & Close' : 'Close & Reconcile'); if (accept) { await write(s.id, d.id, cells); await run(b, s, d.id); } else await saveWizard(b, s, d.id, cells);
      const now = await until(async () => { const r = await record(s.id, d.id); const x = stateOf(s, r); return x === 'Closed & Posted' || (x === 'Closing Control' && was !== 'Closing Control') ? { r, x } : null; }, was === 'Closing Control' && !accept ? 20 : 75); changed(s.id); if (!alive.current) return;
      if (now && now.x === 'Closed & Posted') { notify(`Session ${d.name} is closed. Difference ${money(R(num(at(s, now.r, 'Closing Difference'))))}.`, 'success', '', { label: 'Open', run: () => openRecord(s.id, d.id, d.name, { action: 'pos.sessions' }) }); onClosed(now.r); return; }
      setBusy(''); got.reload(); if (!now) notify('The session was not closed. Your notices in the app say why.', 'warning', 'Closing Register');
    } catch (e) { if (alive.current) setBusy(''); notify(e.message, 'danger', 'Closing Register'); }
  };
  const row = (c, i) => <tr key={c.id}><td>{c.name}</td><td className="n"><Money v={c.expected} /></td><td className="n"><input className="dk-in pos-sum" inputMode="decimal" disabled={!!busy} value={bank[c.id] || ''} placeholder="Not counted" aria-label={`Counted: ${c.name}`} onChange={(e) => setBank({ ...bank, [c.id]: signed(e.target.value) })} /></td><td className="n">{gaps[i + 1] === null || gaps[i + 1] === undefined ? '' : <Gap v={gaps[i + 1]} />}</td></tr>;
  return (
    <Dialog title={d ? `Closing Register: ${d.shop ? d.shop.name : d.name}` : 'Closing Register'} onClose={busy ? undefined : onClose} footer={<>{busy && <span className="pos-foot"><Spin size={14} /> {busy}</span>}
      {d && over && d.mayAccept ? <button type="button" className="dk-btn primary" disabled={!!busy} onClick={() => finish(true)}>Accept Difference &amp; Close</button> : <button type="button" className="dk-btn primary" disabled={!d || !!busy || d.open.length > 0 || !d.mayClose} onClick={() => finish(false)}>Close Register</button>}
      <button type="button" className="dk-btn" disabled={!!busy} onClick={onClose}>Discard</button>{d && <button type="button" className="dk-btn second" disabled={!!busy} onClick={() => { onClose(); openAction('pos.sessionReport', { from: { ws: 'Sessions', rowId: d.id } }); }}>Sales Report</button>}</>}>
      <style>{CSS}</style>{got.error ? <Problem error={got.error} onRetry={got.reload} /> : !d ? <p className="pos-line"><Spin size={16} /> Reading the session…</p> : (<>
        {d.open.length > 0 && <div className="dk-alert danger">{d.open.length} order{d.open.length > 1 ? 's are' : ' is'} not paid yet. Take the payment or cancel {d.open.length > 1 ? 'them' : 'it'} before closing: {d.open.slice(0, 8).map((o, i) => <React.Fragment key={o.id}>{i > 0 && ', '}<button type="button" className="dk-link" onClick={() => { onClose(); openRecord('POS Orders', o.id, o.name, { action: 'pos.orders' }); }}>{o.name}</button></React.Fragment>)}</div>}
        {over && <div className="dk-alert danger">The maximum difference allowed is {money(d.limit)}. {d.mayAccept ? 'Count again, or accept the difference as a manager.' : 'Count again, or ask your manager to accept the difference.'}</div>}{!d.mayClose && !d.mayAccept && <div className="dk-alert info">This session cannot be closed from here now. It is {d.state}.</div>}
        <p><b>{d.name}</b> · {d.orders.n} order{d.orders.n === 1 ? '' : 's'}: <Money v={d.orders.sum} /></p>
        <table className="pos-t"><thead><tr><th>Payment Method</th><th className="n">Expected</th><th className="n">Counted</th><th className="n">Difference</th></tr></thead><tbody>
          <tr><td><b>Cash</b></td><td className="n"><Money v={d.expected} /> <button type="button" className="dk-btn ghost icon small pos-eq" title="The drawer holds what is expected" disabled={!!busy} onClick={() => { setSum(d.expected.toFixed(2)); setN(null); }}>=</button></td><td className="n"><input className="dk-in pos-sum" autoFocus inputMode="decimal" disabled={!!busy} value={sum} placeholder="0.00" aria-label="Cash counted" onChange={(e) => { setSum(amount(e.target.value)); setN(null); }} /></td><td className="n">{gaps[0] === null ? '' : <Gap v={gaps[0]} />}</td></tr>
          {d.drawer.map(([l, v], i) => <tr key={l + i} className="sub"><td>{l}</td><td className="n"><Money v={v} /></td><td /><td /></tr>)}{d.counts.map(row)}{d.others.map((x) => <tr key={x.name}><td>{x.name}</td><td className="n"><Money v={x.sum} /></td><td /><td /></tr>)}</tbody></table>
        <button type="button" className="dk-btn second" disabled={!!busy} aria-expanded={!!n} onClick={() => { setN(n ? null : {}); if (!n) setSum(''); }}><Icon name="list" size={13} /> Coins/Bills</button>
        {n && <Coins coins={d.coins} n={n} off={!!busy} set={(x) => { setN(x); setSum(sumOfCoins(d.coins, x).toFixed(2)); }} />}
        <label className="pos-field"><b>Closing note</b><textarea className="dk-in" rows={2} disabled={!!busy} value={note} placeholder="Add a closing note..." onChange={(e) => setNote(e.target.value)} /></label></>)}
    </Dialog>);
}

// The same windows from the button of a form: a shop, or a session.
export function PosOpen({ schema, row, onClose }) {
  const { openAction } = useDeck(); const shop = schema.key === 'POS Configs' ? { id: row.rowid, name: text(schema.titleField, row[schema.titleField.id]) } : linkOf(schema, row, 'POS Configuration');
  return <OpenRegister shop={shop} onClose={onClose} onOpened={() => { onClose(); openAction('pos.register', { from: { ws: 'POS Configs', rowId: shop.id, title: shop.name } }); }} />;
}
export const PosClose = ({ row, onClose }) => <CloseRegister sessionId={row.rowid} onClose={onClose} onClosed={onClose} />;
