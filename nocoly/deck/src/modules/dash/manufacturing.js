// Manufacturing Overview: the orders by state on top, then a card per work centre: what is ready, waiting, running and late, and the
// load of the weeks around this one. Every number is counted with the filter of the list it opens, so both always agree.
import React, { useMemo } from 'react';
import Icon from '../../ui/Icon.js';
import { Chart, COLOR_LATE, COLOR_LATER, COLOR_NOW } from '../../ui/Report.js';
import { Badge, Bone, Divider, Drop, Item, cx, useDeck } from '../../ui/kit.js';
import { DashFrame, Waiting, readAll } from './parts.js';
import { domainOf, initial, useKept } from '../../engine/search.js';
import { searchAll, sumOf, useLoad, useSchema } from '../../hap/rows.js';
import { field, getSchema } from '../../hap/schema.js';
import { matches } from '../../hap/filter.js';
import { addDays, bucket, has, links, num, number, text, today } from '../../hap/format.js';
import { me, openNewWindow } from '../../hap/api.js';
import { JOBS, ORDERS } from '../manufacturing.js';

const TILES = [['Draft', 'Draft'], ['Confirmed', 'Confirmed', 'info'], ['Waiting for Components', 'MO Pending', 'warning'], ['Late', 'Late', 'danger'], ['In Progress', 'In Progress', 'info'], ['To Close', 'To Close', 'success']];
const TONE = { 'In Progress': 'success', Blocked: 'danger' };
const CSS = `.dk-dash h4.still{cursor:default}.dk-motiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(46%,150px),1fr));gap:8px;padding:8px 16px 4px}.dk-motiles button{border:0;border-radius:4px;padding:8px 8px;text-align:center;font-size:14px;line-height:1.35;background:var(--g200);color:var(--g700);cursor:pointer}.dk-motiles b{display:block;font-size:20px;font-weight:500}.dk-motiles button:hover span{text-decoration:underline}.dk-motiles button:focus-visible{outline:2px solid var(--action)}
.dk-motiles .info{background:var(--brand-100);color:var(--action-dark)}.dk-motiles .warning{background:var(--warning-soft);color:var(--warning-text)}.dk-motiles .danger{background:var(--danger-soft);color:var(--danger-text)}.dk-motiles .success{background:var(--success-soft);color:var(--success-text)}.dk-dash .dk-bcard .dk-dot{flex:none;width:14px;height:14px;padding:0;border:0;border-radius:50%;background:var(--g400);cursor:pointer}.dk-dash .dk-bcard .dk-dot.success{background:var(--success)}.dk-dash .dk-bcard .dk-dot.danger{background:var(--danger)}.dk-bcounts b.good{color:var(--success-text)}.dk-bcounts b.bad{color:var(--danger)}`;
// The weeks around this one, by the planned start of the manufacturing order.
function weeks() { const at = (n) => bucket(addDays(today(), 7 * n), 'week'); const [now, one, two] = [at(0), at(1), at(2)]; return [['Before', (d) => d < now.from], ['This Week', (d) => d >= now.from && d <= now.to], ['Next Week', (d) => d >= one.from && d <= one.to], ['+2 Weeks', (d) => d >= two.from && d <= two.to], ['Later', (d) => d > two.to]]; }

export default function Overview({ action }) {
  const { openAction, openRecord, stack } = useDeck(); const { mem } = stack[stack.length - 1]; const sch = useSchema('Work Centers'); const schema = sch.data;
  const [st, setSt] = useKept(mem, 'search', () => initial(action)); const domain = useMemo(() => [['Active', '=', true], ...domainOf(action, st)], [st]); const words = st.words.filter((w) => !w.field).map((w) => w.value).join(' ');
  const places = useLoad(() => searchAll({ ws: 'Work Centers', domain, q: words, sort: [{ f: 'Work Center' }], fields: ['Work Center', 'Code', 'Tags', 'Status', 'OEE (%)', 'OEE Target'] }), [domain, words]);
  // what is open, one request per worksheet; no right on one: its numbers stay away
  const work = useLoad(() => readAll({ orders: { ws: 'Manufacturing Orders', domain: ORDERS['To Do'], fields: ['State', 'MO Readiness', 'Start'] }, jobs: { ws: 'Work Orders', domain: JOBS.Open, fields: ['Work Center', 'Status', 'Expected Duration', 'Manufacturing Order'], by: 'Work Center' } }), ['manufacturing-overview']);
  const orders = work.data && work.data.orders; const jobs = work.data && work.data.jobs; const f = (n) => field(schema, n);

  const cards = schema && places.data ? places.data.rows.map((r) => {
    const rows = (jobs && jobs.by[r.rowid]) || []; const moC = jobs && field(jobs.s, 'Manufacturing Order'); const load = jobs && field(jobs.s, 'Expected Duration'); const start = orders && Object.fromEntries(orders.rows.map((o) => [o.rowid, String(o[field(orders.s, 'Start').id] || '').slice(0, 10)]));
    const moOf = (j) => (links(j[moC.id])[0] || {}).id; const day = (j) => (start && start[moOf(j)]) || ''; const n = (d) => rows.filter((j) => matches(jobs.s, j, d, me.id)); const idle = jobs ? n(JOBS.NotStarted) : []; const late = idle.filter((j) => day(j) && day(j) < today());
    return { id: r.rowid, name: text(f('Work Center'), r[f('Work Center').id]) || 'Unnamed', code: text(f('Code'), r[f('Code').id]), tags: links(r[f('Tags').id]).map((x) => x.name), status: text(f('Status'), r[f('Status').id]) || 'Normal', oee: has(r[f('OEE (%)').id]) ? num(r[f('OEE (%)').id]) : null, target: num(r[f('OEE Target').id]), rows, moOf,
      ready: jobs ? n(JOBS['To Do']).length : 0, waiting: jobs ? n(JOBS.Blocked).length : 0, running: jobs ? n(JOBS['In Progress']).length : 0, late, hours: load ? sumOf(load, rows) / 60 : 0, plan: weeks().map(([label, test]) => { const l = rows.filter((j) => (day(j) ? test(day(j)) : label === 'This Week')); return { label, l, h: load ? sumOf(load, l) / 60 : 0 }; }) };
  }) : null;

  const go = (c, label, d) => openAction('manufacturing.workOrders', { title: label ? `${c.name} – ${label}` : c.name, only: true, domain: [['Work Center', '=', c.id], ...(d || JOBS.Open)] });
  const ofOrders = (c, list, d) => [...d, ['Manufacturing Order', 'in', [...new Set(list.map(c.moOf))]]]; // the planned day stands on the order
  const hours = (c) => openAction('manufacturing.oee', { title: `${c.name} – OEE`, only: true, domain: [['Work Center', '=', c.id], ['Start Date', '>=', 'today-30']] });
  const add = async () => { const s = await getSchema('Manufacturing Orders'); openNewWindow(s, {}, (r) => r && r.rowid && openRecord(s.id, r.rowid, '')); };
  const card = (c) => { // a plain function: as a component made here it would be new at every drawing
    const lines = [['To Launch', c.ready, JOBS['To Do']], ['Waiting', c.waiting, JOBS.Blocked], ['In Progress', c.running, JOBS['In Progress']], ['Late', c.late.length, c.late.length ? ofOrders(c, c.late, JOBS.NotStarted) : null, 'danger']].filter((x) => x[1]); const row = (k) => c.plan.map((p, i) => (k === (i < 1 ? 0 : i < 2 ? 1 : 2) ? p.h : 0));
    return (
      <article key={c.id} className="dk-bcard"><header><button type="button" className={cx('dk-dot', TONE[c.status])} title={`${c.status}. Open the work center to block or unblock it.`} aria-label={c.status} onClick={() => openRecord(schema.id, c.id, c.name)} /><button type="button" className="dk-link title" title={c.name} onClick={() => go(c)}>{c.name}</button>
        <Drop align="end" className="dk-btn ghost icon" title="More" button={<Icon name="dots" size={15} />}><Item onClick={() => go(c)}>Work Orders</Item><Item onClick={() => go(c, 'Waiting', JOBS.Blocked)}>Waiting Availability</Item><Divider /><Item onClick={() => hours(c)}>OEE</Item><Item onClick={() => openAction('manufacturing.workOrdersAnalysis', { title: `${c.name} – Performance`, only: true, domain: [['Work Center', '=', c.id], ['Status', '=', 'Finished']] })}>Performance</Item><Divider /><Item icon="gear" onClick={() => openRecord(schema.id, c.id, c.name)}>Configuration</Item></Drop></header>
        <div className="dk-bsub">{c.status !== 'Normal' && <Badge tone={TONE[c.status]}>{c.status}</Badge>}{c.code && <span>{c.code}</span>}{c.tags.length > 0 && <span>{c.tags.join(', ')}</span>}</div>
        <div className="dk-bmain"><button type="button" className="dk-btn primary" onClick={() => go(c)}>{c.rows.length ? `${c.rows.length} Work Order${c.rows.length > 1 ? 's' : ''}` : 'Work Orders'}</button>
          <div className="dk-bcounts">{!work.data ? <Bone w="70%" /> : !jobs ? <small className="muted">Access denied</small> : <>{lines.map(([label, n, d, tone]) => <button type="button" key={label} className={cx(tone)} onClick={() => go(c, label, d)}><span>{label}</span><b>{n}</b></button>)}{c.hours > 0 && <button type="button" onClick={() => go(c, 'Load')}><span>Load</span><b>{number(c.hours, 1)} h</b></button>}</>}
            {c.oee !== null && <button type="button" title={`Target: ${number(c.target, 0)}%`} onClick={() => hours(c)}><span>OEE</span><b className={c.target && c.oee < c.target ? 'bad' : 'good'}>{number(c.oee, 0)}%</b></button>}</div></div>
        <div className="dk-bchart">{work.data ? <Chart bare stacked height={72} type="bar" xs={c.plan.map((p) => p.label)} m={{ key: 'h', c: { dot: 1 } }} series={[{ label: 'Late, hours', color: COLOR_LATE, values: row(0) }, { label: 'This week, hours', color: COLOR_NOW, values: row(1) }, { label: 'Planned, hours', color: COLOR_LATER, values: row(2) }]} onPick={(i) => go(c, c.plan[i].label, ofOrders(c, c.plan[i].l, JOBS.Open))} /> : <Bone h={56} />}</div>
      </article>);
  };
  return (
    <DashFrame {...{ action, schema, st, setSt }} onRefresh={() => { places.reload(); work.reload(); }} menu={<Item icon="plus" onClick={add}>New Manufacturing Order</Item>} error={sch.error || places.error}>
      <style>{CSS}</style>
      {!(work.data && !orders) && <section><h4 className="still">Manufacturing Orders</h4>
        <div className="dk-motiles">{TILES.map(([label, key, tone]) => { const n = orders ? orders.rows.filter((r) => matches(orders.s, r, ORDERS[key], me.id)).length : null; return <button type="button" key={label} className={cx(n > 0 && tone)} onClick={() => openAction('manufacturing.orders', { title: label, only: true, domain: ORDERS[key] })}><b>{n === null ? '–' : n}</b><span>{label}</span></button>; })}</div></section>}
      <section><h4 className="still">Work Centers</h4>{!cards ? <Waiting n={6} /> : cards.length ? <div className="dk-board">{cards.map((c) => card(c))}</div> : <p className="muted" style={{ margin: '12px 16px' }}>{words || st.words.length ? 'No work center matches this search.' : 'No work center yet. Make one under Configuration › Work Centers.'}</p>}</section>
    </DashFrame>);
}
