// One action: its search, its views, its pager. The views below only draw.
import React, { useEffect, useMemo, useState } from 'react';
import Icon from './Icon.js';
import ControlPanel, { SearchBar, Pager, Switcher } from './ControlPanel.js';
import List, { ListBones } from './List.js';
import Kanban, { Cards, KanbanBones } from './Kanban.js';
import Calendar from './Calendar.js';
import { Graph, Pivot } from './Report.js';
import Board from './Board.js';
import DASH from '../modules/dash/index.js';
import { Bone, Drop, Item, Divider, Empty, Problem, Spin, cx, useDeck, useWidth, isPhone } from './kit.js';
import { getAction, actionFor, fieldsOf, sortOf, columns, toValues } from '../engine/actions.js';
import { domainOf, onlyActive, keywordOf, initial, emptySearch, useKept, filtersOf } from '../engine/search.js';
import { search, searchAll, useLoad, useSchema, activitiesOf, write } from '../hap/rows.js';
import { field } from '../hap/schema.js';
import { matches } from '../hap/filter.js';
import { links, starCell, text } from '../hap/format.js';
import { openNewWindow, openRecordWindow, changed, me, sleep } from '../hap/api.js';
import { buttonsOf, run, way } from '../hap/buttons.js';

const SIZE = 80;
function Batch({ schema, sel, clear, total }) {
  const { notify, confirm } = useDeck(); const [open, setOpen] = useState(false); const [busy, setBusy] = useState('');
  // a button is offered when the app allows it for every ticked record
  const got = useLoad(async () => { const all = await Promise.all(sel.slice(0, 20).map((id) => buttonsOf(schema, id))); return all[0].filter((b) => way(b, schema) === 'run' && all.every((l) => l.some((x) => x.id === b.id))); }, [schema.id, sel], { on: open && sel.length <= 20, live: false });
  const go = async (b) => {
    if (!(await confirm({ title: b.name, text: `${b.question || b.name + '?'}`, more: `${sel.length} record${sel.length > 1 ? 's' : ''} selected.`, ok: b.ok }))) return;
    let bad = 0; for (let i = 0; i < sel.length; i++) { setBusy(`${b.name} ${i + 1} / ${sel.length}`); try { await run(b, schema, sel[i]); } catch (e) { bad += 1; } }
    setBusy(''); notify(bad ? `${sel.length - bad} started, ${bad} refused.` : `“${b.name}” started for ${sel.length} record${sel.length > 1 ? 's' : ''}.`, bad ? 'warning' : 'success'); clear(); await sleep(4000); changed(schema.id); await sleep(8000); changed(schema.id); await sleep(10000); changed(schema.id);
  };
  return (
    <div className="dk-selbar"><span className="dk-selected"><b>{sel.length}</b> selected{total > sel.length ? ` of ${total}` : ''}<button type="button" title="Unselect" onClick={clear}><Icon name="x" size={12} /></button></span>
      {busy ? <span className="dk-working"><Spin size={14} /> {busy}</span> : <Drop className="dk-btn second" onOpen={() => setOpen(true)} button={<><Icon name="gear" size={13} /> Actions</>}>{sel.length > 20 ? <p className="muted dk-none">Select at most 20 records for an action.</p> : got.data ? (got.data.length ? got.data.map((b) => <Item key={b.id} title={b.desc} onClick={() => go(b)}>{b.name}</Item>) : <p className="muted dk-none">No action fits all of them now.</p>) : <p className="dk-none"><Spin size={14} /></p>}</Drop>}
    </div>);
}
function RowButtons({ schema, row, list }) { // a few of the app's buttons in the line itself: 'Approve' or { name, if }
  const { notify } = useDeck(); const [busy, set] = useState(''); const names = list.filter((b) => !b.if || matches(schema, row, b.if, me.id)).map((b) => b.name || b);
  const go = async (e, n) => { e.stopPropagation(); set(n); try { const b = (await buttonsOf(schema, row.rowid)).find((x) => x.name === n); if (!b) notify(`“${n}” is not possible for this record now.`, 'warning'); else if (way(b, schema) !== 'run') openRecordWindow(schema, row.rowid); else { await run(b, schema, row.rowid); await sleep(2500); changed(schema.id); [6000, 18000].forEach((ms) => setTimeout(() => changed(schema.id), ms)); } } catch (x) { notify(x.message, 'danger', n); } set(''); };
  return <span className="dk-rowbtns">{names.map((n) => <button type="button" key={n} className="dk-btn second small" disabled={!!busy} onClick={(e) => go(e, n)}>{busy === n ? <Spin size={11} /> : n}</button>)}</span>;
}

export default function Screen({ entry }) {
  const deck = useDeck(); const { openRecord, module, touch } = deck; const w = useWidth(); const phone = w < 768;
  const action = useMemo(() => getAction(entry.action, entry.module) || actionFor(entry.ws, entry.module), [entry.id]); // eslint-disable-line
  const Dash = action.dash && DASH[action.dash]; const sch = useSchema(action.ws); const schema = sch.data; const other = useSchema(action.newWs); const born = action.newWs ? other.data : schema; /* what New makes */ const { mem } = entry; const views = action.views.filter((v) => v !== 'form');
  const [view, setView] = useKept(mem, 'view', () => (isPhone() && views.includes('kanban') && views[0] === 'list' ? 'kanban' : views[0])); const [st, setSt] = useKept(mem, 'search', () => ({ ...(entry.only ? emptySearch : initial(action)), ...(entry.groups ? { groups: entry.groups } : {}) })); const [page, setPage] = useKept(mem, 'page', 1); const [sort, setSort] = useKept(mem, 'sort', () => sortOf(action.sort)); const [sel, setSel] = useState([]); const [find, setFind] = useState(false);
  const domain = useMemo(() => { const base = entry.only ? [] : action.domain || []; const own = [...[].concat(entry.domain || []), ...domainOf(action, st)]; return [...base, ...own, ...(entry.only ? [] : onlyActive(action, [...base, ...own]))]; }, [st, action, entry.id]); const q = keywordOf(st); // eslint-disable-line
  useEffect(() => { touch(entry, view); }, [view]); // eslint-disable-line
  const setSearch = (n) => { setSt(n); setPage(1); setSel([]); };
  const kan = action.kanban || {}; const groupBy = view === 'kanban' ? st.groups[0] || (schema && kan.groupBy && !field(schema, kan.groupBy) ? null : kan.groupBy) : null; const grouped = view === 'list' ? st.groups.filter((g) => schema && field(schema, g)) : groupBy ? [groupBy] : [];
  const flat = ['list', 'kanban', 'cards'].includes(view); const all = flat && grouped.length > 0;
  const rows = useLoad(() => (all ? searchAll({ ws: action.ws, domain, q, sort, groups: grouped, fields: fieldsOf(schema, action, grouped) }) : search({ ws: action.ws, domain, q, sort, page, size: SIZE, fields: fieldsOf(schema, action) })), [action.ws, domain, q, sort, all ? 'all' : page, all && grouped, all && view], { on: !!schema && flat });
  const wantActs = !!schema && ((view === 'kanban' && kan.activity) || (view === 'list' && columns(schema, action).some((c) => c.widget === 'activity'))); const acts = useLoad(() => activitiesOf(schema.key), [schema && schema.key], { on: wantActs });
  const open = (r, list) => {
    if (action.open === 'window') { openRecordWindow(schema, r.rowid); return; }
    const there = action.open && action.open.to; // a card leads there, a line of the list to the record itself, as in Odoo
    if (there && view === 'kanban') { const name = text(schema.titleField, r[schema.titleField.id]); deck.openAction(getAction(action.open.to, action.module), { title: name, domain: [[action.open.by, '=', r.rowid]], values: { [action.open.by]: JSON.stringify([{ sid: r.rowid, name }]) } }); return; }
    for (const f of there ? [] : [].concat(action.open || [])) { const c = field(schema, f); const l = c && links(r[c.id])[0]; if (l) { openRecord(c.to, l.id, l.name); return; } }
    const t = schema.titleField; openRecord(schema.id, r.rowid, text(t, r[t.id]), { ids: (list || []).slice(0, 500).map((x) => x.rowid), action: action.key[0] === '~' ? undefined : `${action.module}.${action.key}` });
  };
  const same = (o) => (born === schema ? o : Object.fromEntries(Object.entries(o || {}).map(([id, v]) => [(field(born, (schema.byId[id] || {}).name) || {}).id, v]).filter(([id]) => id))); // the field of that name over there
  const onNew = schema && born && born.allowAdd && action.create !== false ? (extra) => openNewWindow(born, { ...toValues(born, action.defaults), ...toValues(born, entry.values), ...same(extra) }, (r) => r && r.rowid && action.open !== 'window' && !Array.isArray(action.open) && openRecord(born.id, r.rowid, '')) : null;
  const star = async (r, c, n) => { try { await write(schema.id, r.rowid, [starCell(c, n)]); } catch (e) { deck.notify(e.message, 'danger'); } };
  const drill = (list, label) => deck.openAction(action, { title: label || entry.title, only: true, view: 'list', domain: list.length <= 200 ? [] : domain, rows: list.length <= 200 ? list.map((r) => r.rowid) : null });
  if (Dash) return <><ControlPanel /><Dash action={action} module={module} /></>;
  if (sch.error) return <><ControlPanel /><Problem error={sch.error} onRetry={sch.reload} /></>;

  const data = rows.data; const total = data ? data.total : null; const list = data ? (entry.rows ? data.rows.filter((r) => entry.rows.includes(r.rowid)) : data.rows) : []; const filtered = st.on.length > 0 || st.words.length > 0 || st.custom.length > 0; const asked = st.words.length > 0 || st.custom.length > 0 || st.on.some((f) => !((action.search || {}).default || []).includes(f)); const say = action.empty; const noun = (schema ? schema.entity || schema.name : '').replace(/^new\s+/i, '').toLowerCase();
  const nothing = data && !list.length; const pages = total ? Math.ceil(total / SIZE) : 1; const paged = flat && !all;
  const helper = <Empty title={filtered ? 'No record matches this search' : (say && say.title) || (typeof say === 'string' ? say : `No ${noun || 'record'} yet`)} help={filtered ? 'Remove a filter or search for something else.' : (say && say.help) || (onNew ? 'Press New to create the first one.' : '')} action={filtered ? <button type="button" className="dk-btn second" onClick={() => setSearch(emptySearch)}>Clear the search</button> : onNew && <button type="button" className="dk-btn primary" onClick={() => onNew()}>New</button>} />;
  const names = (action.list || {}).buttons; const props = { schema, action, rows: list, onOpen: open, acts: acts.data, loading: rows.loading };
  const body = () => {
    if (!schema) return view === 'kanban' ? <KanbanBones /> : <ListBones />;
    if (rows.error && flat) return <Problem error={rows.error} onRetry={rows.reload} />;
    if (view === 'calendar') return <Calendar {...{ schema, action, domain, q, mem }} onOpen={open} onNew={onNew} />;
    if (view === 'graph') return <Graph {...{ schema, action, domain, q, st, mem, drill }} />; if (view === 'pivot') return <Pivot {...{ schema, action, domain, q, st, mem, drill }} />;
    if (!data) return view === 'kanban' ? <KanbanBones /> : view === 'cards' ? <div className="dk-board">{[1, 2, 3, 4].map((i) => <article key={i} className="dk-bcard"><Bone w="50%" h={16} /><Bone h={60} /></article>)}</div> : <ListBones />;
    if (nothing && !(view === 'kanban' && all && !asked && field(schema, groupBy))) return helper; // an empty board still shows its stages
    if (view === 'cards') return <Board {...props} module={module} />;
    if (view === 'kanban') return all ? <Kanban {...props} key={groupBy} groupBy={groupBy} onNew={born === schema ? onNew : null} domain={domain} /> : <Cards {...props} onStar={star} />;
    return <List {...props} groups={grouped.length ? grouped : null} sort={sort} setSort={(s) => { setSort(s); setPage(1); }} sel={sel} setSel={setSel} onStar={star} rowButtons={names ? (r) => <RowButtons schema={schema} row={r} list={names} /> : null} />;
  };
  const bar = schema ? <SearchBar action={action} schema={schema} st={st} set={setSearch} autoFocus={find} /> : <Bone h={32} />;
  return (
    <>
      <ControlPanel onNew={onNew && (() => onNew())} newLabel={action.newLabel} phoneSearch={phone && find}
        gear={schema && <Drop className="dk-btn ghost icon" title="Actions" button={<Icon name="gear" size={14} />}><Item icon="refresh" onClick={() => changed(schema.id)}>Refresh</Item>{filtersOf(action).length > 0 && <><Divider /><Item icon="x" onClick={() => setSearch(emptySearch)}>Clear the search</Item></>}</Drop>}
        centre={sel.length ? <Batch schema={schema} sel={sel} clear={() => setSel([])} total={total} /> : (!phone || find ? bar : null)}
        right={<>{phone && <button type="button" className={cx('dk-btn ghost icon', (find || filtered) && 'on')} title="Search" onClick={() => setFind(!find)}><Icon name={find ? 'x' : 'search'} /></button>}
          {paged && total !== null && !entry.rows && <Pager from={total ? (page - 1) * SIZE + 1 : 0} to={Math.min(page * SIZE, total)} total={total} busy={rows.loading} onPrev={page > 1 ? () => { setPage(page - 1); setSel([]); } : null} onNext={page < pages ? () => { setPage(page + 1); setSel([]); } : null} />}{all && total !== null && <span className="dk-pager"><span>{list.length === total ? total : `${list.length} / ${total}`} records</span></span>}
          <Switcher views={views} view={view} setView={(v) => { setView(v); setSel([]); }} /></>} />
      <div className={cx('dk-body', 'v-' + view)}>{body()}</div>
    </>);
}
