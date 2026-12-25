// The organisation: departments with their people, or people under their manager (the app's views "Department Chart" and
// "Organisation Chart"). Only what every colleague may see.
import React, { useMemo, useState } from 'react';
import Icon from '../../ui/Icon.js';
import { Avatar, Bone, Empty, Problem, cx, useDeck } from '../../ui/kit.js';
import { field, getSchema } from '../../hap/schema.js';
import { searchAll, useLoad } from '../../hap/rows.js';
import { choices, links, people } from '../../hap/format.js';
import { PRESENCE } from '../shared/people.js';

const CSS = `.oc{padding:16px;display:grid;gap:12px;align-content:start}.oc-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.oc-bar .muted{margin-left:auto}
.oc-box>header{display:flex;align-items:center;gap:8px;min-height:30px}.oc-box>header>.title{font-weight:600;font-size:15px;text-align:left}.oc-box>header em{font-style:normal;color:var(--muted);font-size:13px}.oc-box>header .oc-lead{margin-left:auto;display:flex;align-items:center;gap:6px;color:var(--muted);font-size:13px;white-space:nowrap}
.oc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:8px;margin:8px 0 4px}.oc-in{margin:8px 0 0 10px;padding-left:14px;border-left:2px solid var(--line);display:grid;gap:10px}
.dk .oc-p{display:flex;align-items:center;gap:10px;min-width:0;padding:8px 10px;border:1px solid var(--line);border-radius:var(--radius);background:var(--view);text-align:left;font:inherit;color:inherit;cursor:pointer}.dk .oc-p:hover{border-color:var(--action)}.dk .oc-p.lead{border-left:3px solid var(--brand)}.oc-p>span:nth-child(2){min-width:0;flex:1}.oc-p b,.oc-p em{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.oc-p b{font-weight:500}.oc-p em{font-style:normal;color:var(--muted);font-size:12.5px;min-height:1.3em}
.oc-dot{width:9px;height:9px;border-radius:50%;flex:none;background:var(--g500)}.oc-dot.success{background:var(--success)}.oc-dot.info{background:var(--info)}.oc-dot.warning{background:var(--warning)}.oc-row{display:flex;align-items:center;gap:6px}.oc-row>.oc-p{flex:0 1 300px}@media(max-width:767px){.oc{padding:10px}.oc-in{margin-left:4px;padding-left:8px}.oc-box>header{flex-wrap:wrap}.oc-box>header>.title{flex:1 1 calc(100% - 44px)}}`;

// Children by parent. Who stands above himself by a circle of parents becomes a top of his own.
function forest(list, up) {
  const by = new Map(list.map((x) => [x.id, { ...x, kids: [] }])); const tops = [];
  const circle = (x) => { let p = up(x); for (let n = 0; p && n < 60; n++) { if (p === x.id) return true; const q = by.get(p); p = q && up(q); } return !!p; };
  by.forEach((x) => { const p = up(x); if (p && by.has(p) && !circle(x)) by.get(p).kids.push(x); else tops.push(x); }); return tops;
}
const size = (x) => x.kids.reduce((n, k) => n + size(k), 1);

export default function OrgChart() {
  const { openRecord } = useDeck(); const [by, setBy] = useState('dept'); const [shut, setShut] = useState({});
  const got = useLoad(async () => {
    const [es, ds] = await Promise.all([getSchema('Employees'), getSchema('Departments')]);
    const [e, d] = await Promise.all([
      searchAll({ ws: 'Employees', domain: [['Active', '=', true]], sort: [{ f: 'Employee Name' }], fields: ['Employee Name', 'Job Title', 'Department', 'Manager', 'Related User', 'Presence'] }),
      searchAll({ ws: 'Departments', domain: [['Active', '=', true]], sort: [{ f: 'Complete Name' }], fields: ['Department Name', 'Parent Department', 'Manager'] })]);
    const v = (s, r, n) => r[(field(s, n) || {}).id]; const one = (s, r, n) => (links(v(s, r, n))[0] || {});
    return {
      staff: e.rows.map((r) => ({ id: r.rowid, name: v(es, r, 'Employee Name') || 'Unnamed', job: v(es, r, 'Job Title') || '', dept: one(es, r, 'Department').id, boss: one(es, r, 'Manager').id, pic: (people(v(es, r, 'Related User'))[0] || {}).avatar, where: (choices(field(es, 'Presence') || {}, v(es, r, 'Presence'))[0] || {}).value })),
      depts: d.rows.map((r) => ({ id: r.rowid, name: v(ds, r, 'Department Name') || 'Unnamed', up: one(ds, r, 'Parent Department').id, lead: one(ds, r, 'Manager') })),
    };
  }, ['org']);
  const made = useMemo(() => {
    if (!got.data) return null; const { staff, depts } = got.data; const known = new Set(depts.map((x) => x.id)); const of = {}; staff.forEach((p) => { const k = known.has(p.dept) ? p.dept : ''; (of[k] = of[k] || []).push(p); });
    const tops = forest(staff, (p) => p.boss); return { of, depts: forest(depts, (x) => x.up), lead: tops.filter((p) => p.kids.length), alone: tops.filter((p) => !p.kids.length) };
  }, [got.data]);
  if (got.error) return <Problem error={got.error} onRetry={got.reload} />;
  if (!made) return <div className="oc">{[1, 2, 3].map((i) => <div key={i} className="dk-bcard"><Bone w="30%" h={16} /><Bone h={48} /></div>)}</div>;
  if (!got.data.staff.length) return <Empty title="No employee yet" help="The organisation shows here once employees have a department or a manager." />;
  const flip = (id) => setShut((s) => ({ ...s, [id]: !s[id] })); const Fold = ({ id }) => <button type="button" className="dk-btn ghost icon" title={shut[id] ? 'Unfold' : 'Fold'} onClick={() => flip(id)}><Icon name={shut[id] ? 'caretRight' : 'caret'} size={12} /></button>;
  const person = (p, lead) => <button type="button" key={p.id} className={cx('oc-p', lead && 'lead')} onClick={() => openRecord('Employees', p.id, p.name)}><Avatar person={{ name: p.name, avatar: p.pic }} size={34} /><span><b>{p.name}</b><em>{p.job}</em></span>{p.where && <i className={'oc-dot ' + (PRESENCE[p.where] || '')} title={p.where} />}</button>;
  const count = (d) => (made.of[d.id] || []).length + d.kids.reduce((n, k) => n + count(k), 0);
  const Dept = ({ d, top }) => { const own = (made.of[d.id] || []).slice().sort((a, b) => (b.id === d.lead.id) - (a.id === d.lead.id)); const n = count(d); return (
    <section className={cx('oc-box', top && 'dk-bcard')}><header><Fold id={d.id} /><button type="button" className="dk-link title" onClick={() => openRecord('Departments', d.id, d.name)}>{d.name}</button><em>{n} employee{n === 1 ? '' : 's'}</em>{d.lead.id && <span className="oc-lead"><Avatar person={d.lead} size={22} /> {d.lead.name}</span>}</header>
      {!shut[d.id] && <>{own.length > 0 && <div className="oc-grid">{own.map((p) => person(p, p.id === d.lead.id))}</div>}{d.kids.length > 0 && <div className="oc-in">{d.kids.map((k) => <Dept key={k.id} d={k} />)}</div>}</>}</section>); };
  const Boss = ({ p }) => <div><div className="oc-row">{p.kids.length > 0 && <Fold id={p.id} />}{person(p, p.kids.length > 0)}{p.kids.length > 0 && <em className="muted">{size(p) - 1}</em>}</div>{p.kids.length > 0 && !shut[p.id] && <div className="oc-in">{p.kids.filter((k) => k.kids.length).map((k) => <Boss key={k.id} p={k} />)}{p.kids.some((k) => !k.kids.length) && <div className="oc-grid" style={{ margin: 0 }}>{p.kids.filter((k) => !k.kids.length).map((k) => person(k))}</div>}</div>}</div>;
  const rest = by === 'dept' ? made.of[''] || [] : made.alone; const full = made.depts.filter((d) => count(d)); const bare = made.depts.filter((d) => !count(d));
  return (
    <div className="oc"><style>{CSS}</style>
      <div className="oc-bar"><span className="dk-pair">{[['dept', 'Departments'], ['boss', 'Managers']].map(([k, l]) => <button type="button" key={k} className={cx('dk-btn second', by === k && 'on')} aria-pressed={by === k} onClick={() => setBy(k)}>{l}</button>)}</span><span className="muted">{got.data.staff.length} employees, {got.data.depts.length} departments</span></div>
      {by === 'dept' ? full.map((d) => <Dept key={d.id} d={d} top />) : made.lead.map((p) => <section key={p.id} className="dk-bcard oc-box"><Boss p={p} /></section>)}
      {rest.length > 0 && <section className="dk-bcard oc-box"><header><Fold id="rest" /><b>{by === 'dept' ? 'No department' : 'No manager and nobody below'}</b><em>{rest.length} employee{rest.length === 1 ? '' : 's'}</em></header>{!shut.rest && <div className="oc-grid">{rest.map((p) => person(p))}</div>}</section>}
      {by === 'dept' && bare.length > 0 && <section className="dk-bcard oc-box"><header><Fold id="bare" /><b>Departments without employees</b><em>{bare.length}</em></header>{!shut.bare && <div className="dk-tags" style={{ marginTop: 8 }}>{bare.map((d) => <button type="button" key={d.id} className="dk-link" onClick={() => openRecord('Departments', d.id, d.name)}>{d.name}</button>)}</div>}</section>}
    </div>);
}
