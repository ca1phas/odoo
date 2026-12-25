// Import check: names every row of a file that an import would leave out or double, before anything is imported. The app's own import only counts the
// rows it skips. The file is read in the browser and the records are only looked up: nothing is saved. Tried on 25 December 2026: on Skip the import leaves
// out a value that is there and the second of two equal values in the file; other capitals or spaces inside come in as new, spaces around do not count.
import React, { useState } from 'react';
import { Badge, Problem, Spin, cx, useDeck } from '../../ui/kit.js';
import { useKept } from '../../engine/search.js';
import { searchAll, useLoad } from '../../hap/rows.js';
import { canOpen, field, getSchema, mayRead } from '../../hap/schema.js';
import { isOn, kind } from '../../hap/format.js';
import { readSheet } from '../../hap/sheet.js';

const LISTS = ['Contacts', 'Products', 'Product Variants', 'Leads', 'Employees', 'Projects', 'Tasks', 'Equipment', 'Vehicles', 'Locations', 'Lots & Serial Numbers', 'Chart of Accounts', 'Bank Accounts', 'Contact Tags', 'Product Tags', 'CRM Tags', 'Product Categories', 'Units & Packagings', 'Attributes', 'Attribute Values', 'Departments', 'Job Positions'];
const FIRST = { contacts: 'Contacts', crm: 'Leads', employees: 'Employees', project: 'Tasks' }; const CAP = 20000; const PAGE = 200;
const KINDS = { there: ['Already there', 'warning'], twice: ['Twice in the file', 'warning'], empty: ['Empty', 'danger'], near: ['Nearly the same', 'info'], fresh: ['New', 'success'] };
const loose = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const CSS = `.imp{padding:16px;display:grid;gap:16px;overflow:auto;align-content:start}.imp section{padding:16px;background:var(--view);border:1px solid var(--line);border-radius:var(--radius)}.imp-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;align-items:end}.imp-top label{display:grid;gap:4px;font-weight:600;color:var(--head)}.imp-top .dk-in{font-weight:400}.imp-sum{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.imp table{width:100%;border-collapse:collapse}.imp th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;color:var(--head)}.imp td{padding:6px 8px;border-bottom:1px solid var(--g200);vertical-align:top;overflow-wrap:anywhere}.imp th:first-child,.imp td:first-child{width:64px;text-align:right;font-variant-numeric:tabular-nums}`;

export default function ImportCheck() {
  const { module, openRecord, stack } = useDeck(); const { mem } = stack[stack.length - 1]; const [q, setQ] = useKept(mem, 'import', { list: FIRST[module] || 'Products', file: null, by: '', show: '', n: PAGE }); const [bad, setBad] = useState(null);
  const lists = useLoad(async () => { const ok = await Promise.all(LISTS.map(canOpen)); return LISTS.filter((_, i) => ok[i]); }, ['import-lists'], { live: false });
  const choose = async (e) => { const f = e.target.files[0]; if (!f) return; setBad(null); try { const file = await readSheet(f); setQ((o) => ({ ...o, file, by: '', show: '', n: PAGE })); } catch (x) { setBad(x); setQ((o) => ({ ...o, file: null })); } };
  const got = useLoad(async () => {
    const s = await getSchema(q.list); const fits = q.file.head.map((h, i) => ({ h, i, c: Object.values(s.byId).find((c) => mayRead(c) && loose(c.name) === loose(h) && ['text', 'mail', 'phone', 'num'].includes(kind(c))) })).filter((x) => x.h && x.c);
    const by = fits.find((x) => x.h === q.by) || fits.find((x) => x.c.id === s.titleField.id) || fits.find((x) => /name$/i.test(x.c.name)) || fits[0]; if (!by) return { fits, title: s.titleField.name };
    const active = field(s, 'Active'); const { rows, total } = await searchAll({ ws: q.list, fields: [by.c.id, ...(active ? [active.id] : [])], cap: CAP }); const exact = new Map(); const near = new Map(); const seen = new Map(); const seenLoose = new Map();
    rows.forEach((r) => { const v = String(r[by.c.id] === undefined || r[by.c.id] === null ? '' : r[by.c.id]).trim(); if (!v) return; const x = { id: r.rowid, v, off: active && !isOn(r[active.id]) }; if (!exact.has(v)) exact.set(v, x); if (!near.has(loose(v))) near.set(loose(v), x); });
    const list = q.file.rows.map(({ n, cells }) => {
      const v = cells[by.i] || ''; const l = loose(v); const x = exact.get(v); const before = seen.get(v); const like = seenLoose.get(l); if (v && !before) seen.set(v, n); if (v && !like) seenLoose.set(l, n);
      return { n, v, before, ...(!v ? { k: 'empty' } : x ? { k: 'there', x } : before ? { k: 'twice' } : near.has(l) ? { k: 'near', x: near.get(l) } : like ? { k: 'near', like } : { k: 'fresh' }) };
    });
    return { fits, by, list, whole: total <= CAP, count: Object.fromEntries(Object.keys(KINDS).map((k) => [k, list.filter((r) => r.k === k).length])) };
  }, ['import', q.list, q.by, q.file && q.file.name, q.file && q.file.rows.length], { on: !!q.file }); const r = q.file && !got.stale && got.data;
  const show = r && r.list && (q.show || Object.keys(KINDS).find((k) => k !== 'fresh' && r.count[k]) || 'all'); const rows = r && r.list ? r.list.filter((x) => show === 'all' || x.k === show) : [];
  const why = (x) => { const name = r.by.h; const link = (y) => <button type="button" className="dk-link" onClick={() => openRecord(q.list, y.id, y.v)}>{y.v}</button>;
    if (x.k === 'there') return <>{link(x.x)} has this {name}{x.x.off ? ' and is archived' : ''}{x.before ? `; row ${x.before} has it too` : ''}.</>; if (x.k === 'twice') return `The same as row ${x.before}.`; if (x.k === 'near') return <>Comes in as a new one, but {x.x ? link(x.x) : `row ${x.like}`} differs only in capitals or spaces.</>; return x.k === 'empty' ? `This row has no ${name}.` : ''; };
  return (
    <div className="imp"><style>{CSS}</style>
      <section><div className="imp-top">
        <label>What does the file hold?<select className="dk-in" value={q.list} onChange={(e) => setQ({ ...q, list: e.target.value, by: '', show: '', n: PAGE })}>{[...new Set([...(lists.data || []), q.list])].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Excel or CSV file<input className="dk-in" type="file" accept=".xlsx,.csv" onClick={(e) => { e.target.value = ''; }} onChange={choose} /></label>
        {r && r.by && <label>Compare by<select className="dk-in" value={r.by.h} onChange={(e) => setQ({ ...q, by: e.target.value, show: '', n: PAGE })}>{r.fits.map((x) => <option key={x.i}>{x.h}</option>)}</select></label>}
      </div>{bad && <div className="dk-alert danger" style={{ marginTop: 12 }}>{bad.message}</div>}
        {!q.file && !bad && <p className="muted" style={{ margin: '12px 0 0' }}>Choose the file you want to import. You see which rows are already in the app, before anything is saved. The first row must hold the names of the fields.</p>}</section>
      {q.file && <section>{got.error ? <Problem error={got.error} onRetry={got.reload} /> : !r ? <p><Spin /></p> : !r.by ? <div className="dk-alert warning">No heading of {q.file.name} is a field of {q.list}. The first row must hold names such as {r.title}.</div> : (<>
        <p style={{ marginTop: 0 }}><b>{q.file.name}</b>{q.file.sheet && `, sheet ${q.file.sheet}`}: {q.file.rows.length} rows, compared by {r.by.h} with {q.list}.{!r.whole && ` Only the first ${CAP} records were compared.`}</p>
        <div className="imp-sum">{[['all', 'All', q.file.rows.length], ...Object.entries(KINDS).map(([k, [l]]) => [k, k === 'empty' ? `No ${r.by.h}` : l, r.count[k]])].filter((x) => x[2]).map(([k, l, n]) => <button type="button" key={k} className={cx('dk-btn second small', show === k && 'on')} aria-pressed={show === k} onClick={() => setQ({ ...q, show: k, n: PAGE })}>{l} {n}</button>)}</div>
        <table><thead><tr><th>Row</th><th>{r.by.h}</th><th>Result</th><th>Why</th></tr></thead><tbody>{rows.slice(0, q.n).map((x) => <tr key={x.n}><td>{x.n}</td><td>{x.v}</td><td><Badge tone={KINDS[x.k][1]}>{x.k === 'empty' ? `No ${r.by.h}` : KINDS[x.k][0]}</Badge></td><td>{why(x)}</td></tr>)}</tbody></table>
        {rows.length > q.n && <p><button type="button" className="dk-btn second" onClick={() => setQ({ ...q, n: q.n + PAGE })}>Show {Math.min(PAGE, rows.length - q.n)} more</button></p>}
        <p className="muted" style={{ margin: '14px 0 0' }}>Then import the file in {q.list}: ··· beside the name, Import, Import Excel. Tick Identify duplicates, choose Skip and match by {r.by.h}: the rows marked Already there or Twice in the file are then left out.</p></>)}</section>}
    </div>);
}
