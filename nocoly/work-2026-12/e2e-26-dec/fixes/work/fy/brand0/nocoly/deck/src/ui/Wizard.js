// The small window of a button that fills in plain fields. Everything else goes to the app's own window.
import React, { useState } from 'react';
import { DateIn, Dialog, Spin, Stars, useDeck } from './kit.js';
import { has, isOn, kind, keys } from '../hap/format.js';
import { parse } from '../hap/schema.js';
import { saveWizard } from '../hap/buttons.js';

function firstValue(f, c, row) {
  const d = parse(f.defsource || '[]', []); const s = Array.isArray(d) && d[0];
  if (s && s.cid) return row[s.cid] === undefined || row[s.cid] === null ? '' : row[s.cid];
  if (s && s.staticValue !== undefined && s.staticValue !== '') return s.staticValue;
  return row[c.id] === undefined || row[c.id] === null ? '' : row[c.id];
}
export default function Wizard({ b, schema, row, onClose, onDone }) {
  const { notify } = useDeck(); const list = b.fields.map((f) => ({ f, c: schema.byId[f.controlId], k: kind(schema.byId[f.controlId]) })); const [busy, setBusy] = useState(false); const [bad, setBad] = useState({});
  const [v, set] = useState(() => Object.fromEntries(list.map(({ f, c, k }) => {
    const x = firstValue(f, c, row);
    return [c.id, k === 'opt' ? keys(x)[0] || '' : k === 'opts' ? keys(x) : k === 'bool' ? isOn(x) : k === 'date' ? String(x).slice(0, 10) : k === 'datetime' ? String(x).slice(0, 19).replace(' ', 'T') : String(x)];
  })));
  const put = (id, x) => set((o) => ({ ...o, [id]: x }));
  const stored = (k, x) => (k === 'opt' ? (x ? JSON.stringify([x]) : '') : k === 'opts' ? JSON.stringify(x) : k === 'bool' ? (x ? '1' : '0') : k === 'datetime' ? (x ? `${x.replace('T', ' ')}:00`.slice(0, 19) : '') : String(x));
  const save = async () => {
    const miss = {};
    list.forEach(({ f, c, k }) => {
      const x = v[c.id]; const filled = Array.isArray(x) ? x.length > 0 : has(x);
      if ((f.type === 3 || c.required) && k !== 'bool' && !filled) miss[c.id] = 'Fill in this field.';
      if (['num', 'money'].includes(k) && x !== '' && Number.isNaN(Number(x))) miss[c.id] = 'Enter a number.';
    });
    setBad(miss); if (Object.keys(miss).length) return; setBusy(true);
    const cells = list.filter(({ f }) => f.type !== 1).map(({ c, k }) => ({ controlId: c.id, controlName: c.name, type: c.type, value: stored(k, v[c.id]) }));
    try { await saveWizard(b, schema, row.rowid, cells); onDone(b.name); } catch (e) { notify(e.message, 'danger', b.name); setBusy(false); }
  };
  const input = (f, c, k) => {
    const x = v[c.id]; const off = f.type === 1; const opts = c.options || [];
    if (k === 'opt' && opts.length <= 4) return <span className="dk-radios">{opts.map((o) => <label key={o.key} className="dk-radio"><input type="radio" disabled={off} name={c.id} checked={x === o.key} onChange={() => put(c.id, o.key)} />{o.value}</label>)}</span>;
    if (k === 'opt') return <select className="dk-in" disabled={off} value={x} onChange={(e) => put(c.id, e.target.value)}><option value="" />{opts.map((o) => <option key={o.key} value={o.key}>{o.value}</option>)}</select>;
    if (k === 'opts') return <span className="dk-radios">{opts.map((o) => <label key={o.key} className="dk-radio"><input type="checkbox" disabled={off} checked={x.includes(o.key)} onChange={(e) => put(c.id, e.target.checked ? x.concat(o.key) : x.filter((y) => y !== o.key))} />{o.value}</label>)}</span>;
    if (k === 'bool') return <input type="checkbox" disabled={off} checked={x} onChange={(e) => put(c.id, e.target.checked)} />;
    if (k === 'star') return <Stars value={x} max={Number(c.max) || 5} onChange={off ? undefined : (n) => put(c.id, String(n))} />;
    if (k === 'text' && (c.size === 12 || String(x).length > 60)) return <textarea className="dk-in" rows={Math.min(10, 3 + String(x).split('\n').length)} disabled={off} value={x} onChange={(e) => put(c.id, e.target.value)} />;
    if (k === 'date' || k === 'datetime') return <DateIn withTime={k === 'datetime'} disabled={off} value={x} onChange={(y) => put(c.id, y)} label={c.name} />;
    return <span className="dk-unit"><input className="dk-in" disabled={off} type={['num', 'money'].includes(k) ? 'number' : 'text'} step="any" value={x} onChange={(e) => put(c.id, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />{c.suffix && <i>{c.suffix}</i>}</span>;
  };
  return (
    <Dialog title={b.name} onClose={busy ? undefined : onClose} footer={<><button type="button" className="dk-btn primary" onClick={save} disabled={busy}>{busy ? <Spin size={14} /> : b.ok === 'Confirm' ? b.name : b.ok}</button><button type="button" className="dk-btn" onClick={onClose} disabled={busy}>{b.no === 'Cancel' ? 'Discard' : b.no}</button></>}>
      {b.desc && <p className="muted">{b.desc}</p>}
      <dl className="dk-wiz">{list.map(({ f, c, k }) => <React.Fragment key={c.id}><dt>{c.name}{(f.type === 3 || c.required) && <i>*</i>}</dt><dd>{input(f, c, k)}{bad[c.id] && <small className="late">{bad[c.id]}</small>}</dd></React.Fragment>)}</dl>
    </Dialog>);
}
