// The top bar: apps, the module's name, its menus, activities, the user. And the launcher behind the apps button.
import React, { useEffect, useMemo, useState } from 'react';
import Icon, { ModuleIcon } from './Icon.js';
import { Avatar, Drop, Item, Spin, cx, useDeck, useWidth } from './kit.js';
import { MODULES } from '../modules/index.js';
import { getAction } from '../engine/actions.js';
import { TILES, allowed, openTile, ready } from '../engine/targets.js';
import { canOpen, getSchema, field } from '../hap/schema.js';
import { searchAll, useLoad, ACT } from '../hap/rows.js';
import { links, today } from '../hap/format.js';
import { me } from '../hap/api.js';

// items of a menu: 'action', 'module.action', {label, items} for a heading with entries
const flatten = (items) => items.flatMap((i) => (i && i.items ? i.items : [i]));
export function useMenus(moduleKey) { // only what this user may open
  const m = MODULES[moduleKey]; const refs = useMemo(() => (m ? [...new Set(m.menus.flatMap((x) => flatten(x.items || [x.action])))].filter(Boolean) : []), [m]);
  const may = useLoad(async () => { const wss = [...new Set(refs.map((r) => (getAction(r, moduleKey) || {}).ws).filter(Boolean))]; const ok = await Promise.all(wss.map(canOpen)); return Object.fromEntries(wss.map((w, i) => [w, ok[i]])); }, [moduleKey], { live: false, on: !!m });
  if (!m) return { menus: [], known: true };
  const good = (r) => { const a = getAction(r, moduleKey); return a && (!a.ws || !may.data || may.data[a.ws] !== false); }; const entry = (r) => ({ ref: r, label: (getAction(r, moduleKey) || {}).menu || (getAction(r, moduleKey) || {}).title });
  const menus = m.menus.map((x) => { const parts = (x.items || [x.action]).map((i) => (i && i.items ? { label: i.label, items: i.items.filter(good).map(entry) } : good(i) ? entry(i) : null)).filter((i) => i && (!i.items || i.items.length)); return { label: x.label, parts, single: !x.items }; }).filter((x) => x.parts.length);
  return { menus, known: !!may.data || !!may.error };
}
const DOCS = [['Lead', 'Opportunity'], ['Order', 'Sales Order'], ['Invoice', 'Journal Entry'], ['Contact', 'Contact'], ['Purchase Order', 'Purchase Order'], ['Task', 'Task'], ['Employee', 'Employee'], ['Applicant', 'Applicant'], ['Maintenance Request', 'Maintenance Request']];
function Bell() {
  const { openMenu } = useDeck();
  const st = useLoad(async () => {
    const s = await getSchema(ACT.ws); const r = await searchAll({ ws: ACT.ws, domain: [['Assigned To ', '=', 'me'], ['Status', '=', 'Scheduled']], fields: ['Due Date', ...DOCS.map((d) => d[0])], cap: 1000 }); const docs = DOCS.map(([l, name]) => [field(s, l), name]); const due = field(s, 'Due Date'); const t = today(); const by = {};
    r.rows.forEach((x) => { const k = (docs.find(([c]) => c && links(x[c.id]).length) || [])[1] || 'Other'; const d = String(x[due.id] || '').slice(0, 10); by[k] = by[k] || { late: 0, today: 0, later: 0 }; by[k][!d || d > t ? 'later' : d < t ? 'late' : 'today'] += 1; }); return by;
  }, ['bell']);
  if (!st.data) return null; const rows = Object.entries(st.data).sort((a, b) => a[0].localeCompare(b[0])); const n = rows.reduce((a, [, x]) => a + x.late + x.today, 0);
  const go = (k, extra) => openMenu('common.activities', { title: `My Activities: ${k}`, domain: [...(k === 'Other' ? DOCS.map((d) => [d[0], 'not set']) : [[DOCS.find((d) => d[1] === k)[0], 'set']]), ...extra] });
  return (
    <Drop align="end" className="dk-nav-b" menuClass="dk-bell" title="Activities" button={<><Icon name="clock" size={17} />{n > 0 && <i className="count">{n}</i>}</>}>
      {rows.length ? rows.map(([k, x]) => <div key={k} className="dk-bell-r"><button type="button" data-close="" onClick={() => go(k, [])}><b>{k}</b></button><span><button type="button" data-close="" className={cx(x.late && 'late')} onClick={() => go(k, [['Due Date', '<', 'today']])}>{x.late} Late</button><button type="button" data-close="" className={cx(x.today && 'today')} onClick={() => go(k, [['Due Date', '=', 'today']])}>{x.today} Today</button><button type="button" data-close="" className={cx(x.later && 'planned')} onClick={() => go(k, [['Due Date', '>', 'today']])}>{x.later} Future</button></span></div>) : <p className="muted dk-none">Congratulations, you're done with your activities.</p>}
    </Drop>);
}
export default function NavBar({ onApps, home }) {
  const { module, openMenu, stack } = useDeck(); const w = useWidth(); const phone = w < 768; const m = MODULES[module]; const { menus, known } = useMenus(module); const [side, setSide] = useState(false);
  useEffect(() => { setSide(false); }, [stack.length, module]);
  const now = stack[0] ? `${stack[0].module}.${stack[0].action}` : ''; const isNow = (r) => { const a = getAction(r, module); return a && `${a.module}.${a.key}` === now; };
  const part = (p, i) => (p.items ? <div key={i} className="dk-mgroup"><h6>{p.label}</h6>{p.items.map((x) => <Item key={x.ref} className={cx('in', isNow(x.ref) && 'now')} onClick={() => openMenu(x.ref)}>{x.label}</Item>)}</div> : <Item key={p.ref} className={cx(isNow(p.ref) && 'now')} onClick={() => openMenu(p.ref)}>{p.label}</Item>);
  return (
    <nav className="dk-nav" style={m && m.bar && !home ? { background: m.bar, borderColor: m.bar } : undefined}>
      <button type="button" className={cx('dk-nav-b apps', home && 'on')} title="Home Menu" onClick={onApps}><Icon name="apps" size={18} /></button>
      {m && !home && <button type="button" className="dk-brand" onClick={() => openMenu(m.home)}>{m.name}</button>}
      {!home && !phone && known && menus.map((x) => (x.single ? <button type="button" key={x.label} className="dk-nav-b" onClick={() => openMenu(x.parts[0].ref)}>{x.label}</button> : <Drop key={x.label} hover className="dk-nav-b" menuClass="dk-navmenu" button={x.label}>{x.parts.map(part)}</Drop>))}
      <span className="grow" />
      <Bell /><span className="dk-user" title={me.name}><Avatar person={me} size={26} />{w > 1000 && <span>{me.name}</span>}</span>
      {!home && phone && <button type="button" className="dk-nav-b" title="Menu" onClick={() => setSide(true)}><Icon name="menu" size={20} /></button>}
      {side && <div className="dk-side" onClick={(e) => { if (e.target === e.currentTarget || e.target.closest('[data-close]')) setSide(false); }}><div><header><b>{m.name}</b><button type="button" className="dk-btn ghost icon" title="Close" onClick={() => setSide(false)}><Icon name="x" /></button></header>{menus.map((x) => <section key={x.label}>{!x.single && <h5>{x.label}</h5>}{x.parts.map(part)}</section>)}</div></div>}
    </nav>);
}
export function Launcher() {
  const { openModule, notify } = useDeck(); const [busy, set] = useState(''); const tiles = allowed(TILES.filter((t) => ready(t, MODULES)));
  return (
    <div className="dk-home"><div className="dk-tiles">{tiles.map((t) => <button type="button" key={t.key} className="dk-tile" onClick={() => { if (!t.to.module) set(t.key); if (!openTile(t, openModule, MODULES)) { set(''); notify('This page is not ready yet.', 'warning'); } }}><span>{busy === t.key ? <Spin size={30} /> : <ModuleIcon name={t.key} size={52} color={(MODULES[t.key] || {}).color} />}</span><em>{t.name}</em></button>)}</div></div>);
}
