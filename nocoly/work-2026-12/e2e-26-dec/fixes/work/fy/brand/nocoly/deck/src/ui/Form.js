// One record as an Odoo form: buttons and stages, stat buttons, title, groups, notebook with lines and totals, chatter.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.js';
import Cell, { symbolOf } from './Cell.js';
import Chatter from './Chatter.js';
import Wizard from './Wizard.js';
import ControlPanel, { Pager } from './ControlPanel.js';
import { Avatar, Bone, Drop, Item, Problem, Spin, Stars, cx, useDeck, useWidth, Tag } from './kit.js';
import { getAction, actionFor, formAction, column, columns, refsIn, showable, toValues, MONEY_HOME } from '../engine/actions.js';
import { getSchema, field, mayWrite, parseRef, wsName, buttonId, isSystem, mayRead } from '../hap/schema.js';
import { count, offered, related, record, search, stages, useLoad, useSchema, write } from '../hap/rows.js';
import { fill, matches, varsIn } from '../hap/filter.js';
import { choices, files, has, kind, links, linkCount, money, number, num, picture, starCell, starsOf, strip, text, unwrap } from '../hap/format.js';
import { me, openRecordWindow, openNewWindow, changed, sleep } from '../hap/api.js';
import { buttonsOf, way, run, settle, create, inWindow } from '../hap/buttons.js';
import DASH from '../modules/dash/index.js';

const cellText = (schema, action, row, ref) => { const c = field(schema, ref); return c ? text(c, row[c.id], { symbol: symbolOf(schema, action, row, c) }) : ''; };

function StatusBar({ schema, conf, row, onMoved, phone }) {
  const { notify } = useDeck(); const c = conf && field(schema, conf.field); const k = kind(c); const [busy, set] = useState(''); const box = useRef(null); const [room, setRoom] = useState(99); const w = useWidth();
  const col = (conf && conf.columns) || {}; // the stages this record may stand in
  const st = useLoad(async () => { if (k !== 'rel') return null; const [list, own] = await Promise.all([stages(c, col), offered(c, col, schema, row)]); return own ? list.filter((s) => own.has(s.key)) : list; }, [c && c.to, fill(col.domain, schema, row)], { on: !!c });
  useLayoutEffect(() => { setRoom(99); }, [w, row.rowid, st.data]);
  useLayoutEffect(() => { const el = box.current; const n = el ? el.querySelectorAll('.dk-step:not(.more)').length : 0; if (n > 1 && el.scrollWidth > el.clientWidth + 1) setRoom(n - 1); }); // one less each time until it fits
  if (!c) return null;
  const now = k === 'rel' ? (links(row[c.id])[0] || {}).id : (choices(c, row[c.id])[0] || {}).key;
  let steps = k === 'rel' ? (st.data || []) : (conf.steps ? conf.steps.map((l) => (c.options || []).find((o) => o.value === l)).filter(Boolean) : (c.options || [])).map((o) => ({ key: o.key, label: o.value }));
  if (now && !steps.some((s) => s.key === now) && (k !== 'rel' || st.data)) steps = steps.concat({ key: now, label: k === 'rel' ? (links(row[c.id])[0] || {}).name : (choices(c, row[c.id])[0] || {}).value });
  const main = steps.filter((s) => !s.fold || s.key === now); while (main.length > room) main.splice(main[main.length - 1].key === now ? 0 : main.length - 1, 1); const rest = steps.filter((s) => !main.includes(s)); const live = conf.click && mayWrite(c) && row._edit;
  const go = async (s) => {
    if (!live || s.key === now) return; set(s.key);
    try { await write(schema.id, row.rowid, [{ controlId: c.id, type: c.type, value: JSON.stringify(k === 'rel' ? [{ sid: s.key, name: s.label }] : [s.key]) }]); onMoved(); } catch (e) { notify(e.message, 'danger', `Not moved to ${s.label}`); }
    set('');
  };
  if (phone && main.length) {
    const cur = steps.find((s) => s.key === now);
    return <div className="dk-steps phone"><Drop align="end" className="dk-step on" button={<>{cur ? cur.label : 'Status'} <Icon name="caret" size={16} /></>}>{steps.map((s) => <Item key={s.key} on={s.key === now} disabled={!live} onClick={() => go(s)}>{s.label}</Item>)}</Drop></div>;
  }
  return (
    <div className="dk-steps" ref={box}>
      {main.map((s) => <button type="button" key={s.key} className={cx('dk-step', s.key === now && 'on', live && 'live')} onClick={() => go(s)} disabled={!live && s.key !== now} aria-current={s.key === now || undefined}>{busy === s.key ? <Spin size={12} /> : s.label}</button>)}
      {rest.length > 0 && <Drop className="dk-step more live" align="end" button="..." title="More stages">{rest.map((s) => <Item key={s.key} disabled={!live} onClick={() => go(s)}>{s.label}</Item>)}</Drop>}
    </div>);
}

// A value on the form: relations lead to their record, addresses and numbers can be used.
export function FormValue({ schema, action, row, col }) {
  const { openRecord } = useDeck(); const { c } = col; const v = unwrap(c, row[c.id]); const k = col.kind;
  if ((k === 'rel' || (k === 'rels' && col.widget === 'links')) && c.to) { const l = links(v); return l.length ? <span className="dk-links">{l.map((x) => <button type="button" key={x.id} className="dk-link" onClick={() => openRecord(c.to, x.id, x.name)}>{x.name}</button>)}</span> : null; }
  if (k === 'mail' && has(v)) return <a className="dk-link" href={'mailto:' + v}>{v}</a>;
  if (k === 'phone' && has(v)) return <a className="dk-link" href={'tel:' + String(v).replace(/[^\d+]/g, '')}>{v}</a>;
  if (k === 'text' && /^https?:\/\//.test(String(v))) return <a className="dk-link" href={v} target="_blank" rel="noreferrer">{v}</a>;
  if (k === 'rich') return <div className="dk-rich">{strip(v)}</div>;
  if (k === 'text' && String(v || '').length > 90) return <div className="dk-rich">{String(v)}</div>;
  if (k === 'file') { const f = files(v); return f.length ? <span className="dk-attach">{f.map((x, i) => <a key={i} href={x.url || x.thumb} target="_blank" rel="noreferrer">{x.thumb ? <img src={x.thumb} alt="" /> : <Icon name="file" />}<span>{x.name}</span></a>)}</span> : null; }
  return <Cell col={col} row={row} schema={schema} action={action} />;
}
function Group({ schema, action, row, group }) {
  const fields = (Array.isArray(group) ? group : group.fields).map((r) => column(schema, r, action)).filter((c) => c && c.c && (!c.if || matches(schema, row, c.if, me.id)));
  if (!fields.length) return null;
  return (
    <div className="dk-group-f">{group.title && <h5>{group.title}</h5>}
      <dl>{fields.map((c) => <React.Fragment key={c.key}><dt title={c.c.desc || undefined}>{c.label}{c.c.desc && <sup>?</sup>}</dt><dd className={cx('k-' + c.kind, !has(row[c.c.id]) && 'empty')}><FormValue schema={schema} action={action} row={row} col={c} /></dd></React.Fragment>)}</dl></div>);
}

// ---------- lines ----------
export function Lines({ schema, action, row, tab }) {
  const { openRecord } = useDeck(); const c = field(schema, tab.lines || tab.list); const target = useSchema(c && c.to); const [more, setMore] = useState(40);
  const pseudo = target.data && { key: 'lines', module: action.module, ws: target.data.key, list: { columns: tab.columns, sums: tab.sums, badge: tab.badge }, currency: tab.currency };
  const data = useLoad(() => related(schema.id, row.rowid, c.id, { target: target.data, need: columns(target.data, pseudo).filter((x) => x.c).map((x) => x.c.id).concat([...pseudo.list.columns || [], ...(tab.tones || [])].flatMap((x) => refsIn(x.if || x.when)).map((f) => (field(target.data, f) || {}).id)).filter(Boolean) }), [schema.id, row.rowid, c && c.id, row.utime], { on: !!c && !!target.data });
  if (!c) return <p className="muted">These records are not shown to you.</p>;
  if (data.error || target.error) return <Problem error={data.error || target.error} />;
  if (!target.data || data.data === undefined) return <div className="dk-lines-b">{[1, 2, 3].map((i) => <div key={i}><Bone w="30%" /><Bone w="14%" /><Bone w="12%" /></div>)}</div>;
  const s = target.data; const cols = columns(s, pseudo);
  const sortC = tab.sort ? field(s, tab.sort.replace(/^-/, '')) : (s.byName.Sequence || null); const dir = tab.sort && tab.sort[0] === '-' ? -1 : 1;
  const only = fill(tab.domain, schema, row); const rows = data.data.rows.filter((r) => !only || matches(s, r, only, me.id)).slice().sort((a, b) => {
    if (!sortC) return 0; const x = a[sortC.id]; const y = b[sortC.id];
    return dir * (kind(sortC) === 'num' ? num(x) - num(y) : String(x || '').localeCompare(String(y || '')));
  });
  const sec = tab.section; const sf = sec && field(s, sec.field);
  const mark = (r) => { if (!sf) return ''; const l = (choices(sf, r[sf.id])[0] || {}).value; return l === sec.section ? 'section' : l && l === sec.sub ? 'section sub' : l && l === sec.note ? 'note' : ''; };
  // an amount without a currency of its own is in the currency of the document above it
  const parent = tab.parentCurrency !== false && action.currency ? symbolOf(schema, action, row, { name: '' }) : null;
  const cash = (r, x) => money(r[x.c.id], /\(MYR\)/i.test(x.c.name) ? MONEY_HOME : parent || symbolOf(s, pseudo, r, x.c));
  return (
    <div className="dk-lines">
      <table className="dk-list">
        <thead><tr>{cols.map((x) => <th key={x.key} className={cx(x.num && 'num')}>{x.label}</th>)}</tr></thead>
        <tbody>
          {rows.slice(0, more).map((r) => {
            const m = mark(r); if (m) { const d = field(s, sec.text); return <tr key={r.rowid} className={m}><td colSpan={cols.length}>{d ? text(d, r[d.id]) : ''}</td></tr>; }
            return <tr key={r.rowid} className={cx(tab.list && 'dk-row', ...(tab.tones || []).filter((t) => matches(s, r, t.when, me.id)).map((t) => 't-' + t.tone))} onClick={tab.list ? () => openRecord(s.id, r.rowid, text(s.titleField, r[s.titleField.id])) : undefined}>{cols.map((x) => <td key={x.key} className={cx(x.num && 'num', 'k-' + x.kind)}>{x.if && !matches(s, r, x.if, me.id) ? null : x.money && !x.widget && has(r[x.c.id]) ? cash(r, x) : <Cell col={x} row={r} schema={s} action={pseudo} list />}</td>)}</tr>;
          })}
          {!rows.length && <tr className="dk-blank"><td colSpan={cols.length} className="muted">{tab.empty || 'No lines yet.'}</td></tr>}
        </tbody>
        {cols.some((x) => x.sum) && rows.length > 0 && <tfoot><tr>{cols.map((x) => { const t = x.sum && rows.reduce((a, r) => a + num(r[x.c.id]), 0); return <td key={x.key} className={cx(x.num && 'num')}>{x.sum ? (x.money ? money(t, parent || MONEY_HOME) : number(t, Math.min(x.c.dot || 0, 2))) : ''}</td>; })}</tr></tfoot>}
      </table>
      {rows.length > more && <button type="button" className="dk-link" onClick={() => setMore(more + 100)}>Load more... ({rows.length - more} remaining)</button>}
    </div>);
}
function Totals({ schema, action, row, list }) {
  const rows = list.map((r) => { const o = typeof r === 'string' ? {} : r; const c = field(schema, r); return c && (!o.if || matches(schema, row, o.if, me.id)) ? { c, label: parseRef(r).label || c.name, v: row[c.id], big: o.big } : null; }).filter(Boolean);
  if (!rows.length) return null; const last = rows.some((x) => x.big) ? null : rows[rows.length - 1];
  return <table className="dk-totals"><tbody>{rows.map((x) => <tr key={x.c.id} className={cx((x.big || x === last) && 'big')}><th>{x.label}:</th><td>{money(x.v, symbolOf(schema, action, row, x.c))}</td></tr>)}</tbody></table>;
}
function Notebook({ schema, action, row, tabs, mem }) {
  // a tab without anything this user may read is no tab
  const some = (t) => (t.part ? true : t.lines || t.list ? !!field(schema, t.lines || t.list) : [t.html, t.text, ...(t.totals || []), ...(t.groups || []).flatMap((g) => (Array.isArray(g) ? g : g.fields))].some((r) => r && field(schema, r)));
  const list = tabs.filter((t) => (!t.if || matches(schema, row, t.if, me.id)) && some(t));
  const [at, setAt] = useState(mem.tab || 0); const t = list[Math.min(at, list.length - 1)]; if (!t) return null;
  const words = (t.html || t.text) && field(schema, t.html || t.text); const Part = t.part && DASH[t.part]; // a component of dash/index.js, above the lines
  const badge = (x) => { const c = x.list && x.count !== false && field(schema, x.list); const n = c ? linkCount(row[c.id]) : 0; return n ? <em>{n}</em> : null; };
  return (
    <div className="dk-book">
      <div className="dk-tabs" role="tablist">{list.map((x, i) => <button type="button" role="tab" key={x.label} aria-selected={x === t} className={cx(x === t && 'on')} onClick={() => { setAt(i); mem.tab = i; }}>{x.label}{badge(x)}</button>)}</div>
      <div className="dk-tab" role="tabpanel">
        {Part && <Part key={t.label + row.rowid} schema={schema} action={action} row={row} tab={t} />}
        {(t.lines || t.list) && <Lines key={t.label} schema={schema} action={action} row={row} tab={t} />}
        {(words || t.totals) && <div className="dk-under"><div className="dk-rich grow">{words ? (strip(row[words.id]) || <span className="muted">{t.blank || `${words.name.trim()}...`}</span>) : null}</div>{t.totals && <Totals schema={schema} action={action} row={row} list={t.totals} />}</div>}
        {t.groups && <div className="dk-groups">{t.groups.map((g, i) => <Group key={i} schema={schema} action={action} row={row} group={g} />)}</div>}
      </div>
    </div>);
}
// No form in the module file: the worksheet's own order of fields, tabs as in the app; only what is filled in.
export function autoForm(schema) {
  const ok = (c) => c.fp[0] !== '0' && mayRead(c) && !isSystem(c) && c.id.length === 24 && (showable(c) || ['rich', 'file', 'place'].includes(kind(c)));
  const tabs = schema.fields.filter((c) => kind(c) === 'tab' && c.fp[0] !== '0'); const inTab = (id) => schema.fields.filter((c) => (c.tab || '') === id && ok(c) && c !== schema.titleField && kind(c) !== 'rels').map((c) => c.id);
  const split = (l) => [l.filter((c, i) => i % 2 === 0), l.filter((c, i) => i % 2)]; const lists = schema.fields.filter((c) => ['rels', 'lines'].includes(kind(c)) && c.fp[0] !== '0' && mayRead(c) && c.type !== 51 && c.type !== 30);
  return {
    auto: true, groups: split(inTab('')),
    tabs: tabs.map((t) => { const l = lists.find((c) => c.tab === t.id); return { label: t.name, groups: split(inTab(t.id)), ...(l ? { list: l.id } : {}) }; }).concat(lists.filter((c) => !c.tab).slice(0, 5).map((c) => ({ label: c.name.trim(), list: c.id }))),
  };
}

export default function FormScreen({ entry }) {
  const { notify, confirm, setTitle, openAction, openRecord, replace, back, stack } = useDeck(); const w = useWidth(); const phone = w < 768; const wide = w >= 1180;
  const sch = useSchema(entry.ws); const schema = sch.data;
  const action = useMemo(() => formAction(entry.action, wsName(entry.ws) || entry.ws, entry.module), [entry.id, entry.ws]); // eslint-disable-line
  const rec = useLoad(() => record(entry.ws, entry.rowId), [entry.ws, entry.rowId]); const btn = useLoad(async () => buttonsOf(await getSchema(entry.ws), entry.rowId), [entry.ws, entry.rowId]);
  const [busy, setBusy] = useState(''); const [wiz, setWiz] = useState(null); const [part, setPart] = useState(null); const [fresh, setFresh] = useState(null); const [opening, setOpening] = useState('');
  const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const turn = useRef(0); // the newest press: an older one that is still being looked after does not free the buttons
  useEffect(() => { setFresh(null); }, [rec.data, entry.rowId]);
  const read = rec.key === JSON.stringify([entry.ws, entry.rowId]) ? rec.data : undefined; const row = fresh && fresh.rowid === entry.rowId ? fresh : read;
  const form = useMemo(() => (schema ? action.form || autoForm(schema) : {}), [schema, action]);
  const titleC = schema && ([].concat(form.title || schema.titleField.id).map((t) => field(schema, t)).filter(Boolean).find((c, i, l) => i === l.length - 1 || !row || has(row[c.id])) || schema.titleField); const title = row && titleC ? text(titleC, row[titleC.id]) || 'Unnamed' : entry.title;
  useEffect(() => { if (title && title !== entry.title) setTitle(entry.id, title); }, [title, entry.id]); // eslint-disable-line
  const edit = () => schema && openRecordWindow(schema, entry.rowId);
  // what may be seen of the record here: the fields the app's own form shows, and hidden ones this page names (a status, a ribbon)
  const shown = useMemo(() => {
    if (!schema) return undefined; const said = JSON.stringify(form); const list = schema.fields.filter((c) => c.id !== 'utime' && mayRead(c) && !isSystem(c) && (c.fp[0] !== '0' || said.includes(`"${c.name}`)));
    return (r) => JSON.stringify(list.map((c) => text(c, r[c.id])));
  }, [schema, form]);
  const ids = entry.ids || []; const at = ids.indexOf(entry.rowId); const step = (n) => (at >= 0 && ids[at + n] ? () => replace(entry.id, { rowId: ids[at + n], title: '' }) : null);
  useEffect(() => { // e edits, the arrows walk through the records
    const f = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('.dk-shade,.dk-menu') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'e' && row) { e.preventDefault(); edit(); } else if (e.key === 'ArrowLeft' && step(-1)) step(-1)(); else if (e.key === 'ArrowRight' && step(1)) step(1)();
    };
    document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f);
  });
  // a stat button without a relation may say how many there are: { ws, where, tally: true }
  const counted = schema && row ? (form.stats || []).filter((s) => s.tally && (!s.if || matches(schema, row, s.if, me.id))) : []; const tally = useLoad(async () => Object.fromEntries(await Promise.all(counted.map(async (s) => [s.label, await count({ ws: s.ws, domain: fill(s.where, schema, row) }).catch(() => 0)]))), [entry.rowId, counted.map((s) => s.label)], { on: counted.length > 0 });
  if (sch.error || (rec.error && !row)) return <><ControlPanel /><Problem error={sch.error || rec.error} onRetry={rec.reload} /></>;

  // the newest record behind a relation; long lists arrive as a number only
  const newest = async (c, value) => { const l = links(value); if (l.length) return l[l.length - 1]; const t = await getSchema(c.to); const r = await related(schema.id, entry.rowId, c.id, { size: 50 }); const x = r.rows.slice().sort((p, q) => (p.ctime < q.ctime ? 1 : -1))[0]; return x && { id: x.rowid, name: text(t.titleField, x[t.titleField.id]) || 'Draft' }; };
  // what a button has made beside this record (an invoice, a delivery …) is one press away, as Odoo opens it
  // and what a later workflow writes on this one shows by itself
  const made = async (old, seen) => {
    const list = (form.stats || []).map((s) => ({ s, c: s.relation && field(schema, s.relation) })).filter((x) => x.c && x.c.to);
    for (let i = 0; i < 6; i++) {
      let now = null; try { now = await record(entry.ws, entry.rowId); } catch (e) { return; } if (!alive.current) return;
      const x = list.find(({ c }) => linkCount(now[c.id]) > linkCount(old[c.id]));
      if (x) { setFresh(now); const n = await newest(x.c, now[x.c.id]).catch(() => null); if (n && alive.current) notify(`${x.s.label}: ${n.name}`, 'success', '', { label: 'Open', run: () => openRecord(x.c.to, n.id, n.name, { action: x.s.to && getAction(x.s.to, entry.module) ? x.s.to : undefined }) }); setTimeout(() => changed(entry.ws), 6000); return; }
      if (now.utime !== seen) { seen = now.utime; setFresh(now); changed(entry.ws); }
      await sleep(3000);
    }
  };
  const follow = async (name, old) => {
    const id = ++turn.current; const free = () => { if (alive.current && turn.current === id) setBusy(''); }; let seen = old.utime; setBusy(name);
    const moved = await settle(schema, entry.rowId, old, { shown, onCalm: free, onChange: (r) => { seen = r.utime; if (alive.current) setFresh(r); } });
    if (moved === 'gone') { if (alive.current) { back(stack.findIndex((e) => e.id === entry.id) - 1); notify(`“${title}” was deleted.`, 'success'); } changed(entry.ws); return; }
    if (!alive.current) return;
    free(); made(old, seen); if (!moved) notify(`“${name}” was started, but this record has not changed yet. The app may still be working on it, or it sent you a message.`, 'warning');
  };
  const press = async (b) => {
    if (b.own) { if (b.own.to) openAction(b.own.to, { title: b.own.title, from: { ws: schema.key, rowId: entry.rowId, title, row, ...b.own.give } }); else setPart(b.own); return; }
    const how = way(b, schema); const before = row; const again = () => changed(entry.ws);
    try {
      if (how === 'wizard') { setWiz(b); return; }
      if (how === 'create') { await create(b, schema, entry.rowId, title, again); return; }
      if (how === 'window') { inWindow(b, schema, entry.rowId, again); return; }
      const q = (conf.ask || {})[b.name]; // a question of the module, where the app asks none
      if ((b.ask || q) && !(await confirm({ title: b.name, text: b.question || q || `${b.name}?`, more: b.more, ok: b.ok, no: b.no }))) return;
      setBusy(b.name); await run(b, schema, entry.rowId); await follow(b.name, before);
    } catch (e) { setBusy(''); notify(e.message, 'danger', b.name); }
  };
  // buttons: those the module file puts first, then the app's order, the rest under More
  const conf = form.buttons || {}; const idsOf = (l) => (schema ? (l || []).map((n) => buttonId(schema, n)).filter(Boolean) : []); const hide = idsOf(conf.hide); const first = idsOf(conf.primary); const tail = idsOf(conf.more);
  // buttons of the module itself: { label, if, to: an action that gets the record, or dash: a small window }; `for` names the app's button it
  // stands in for: it shows only while the app allows that one, and in its place
  const idFor = (o) => (o.for ? buttonId(schema, o.for) : ''); const own = schema && row ? (conf.own || []).filter((o) => (!o.for || (btn.data || []).some((b) => b.id === idFor(o))) && (!o.if || matches(schema, row, o.if, me.id))).map((o) => ({ id: 'own:' + o.label, name: o.label, desc: o.desc, own: o, as: idFor(o) })) : []; const stood = idsOf((conf.own || []).map((o) => o.for).filter(Boolean));
  const rank = (b) => { const id = b.as || b.id; return tail.includes(id) || (b.own && b.own.more) ? 900 : first.includes(id) ? first.indexOf(id) : b.own && !b.as ? -1 : 100; };
  const sorted = own.concat((btn.data || []).filter((b) => !hide.includes(b.id) && !stood.includes(b.id))).map((b, i) => [b, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  const visible = sorted.filter((b) => rank(b) < 900).slice(0, phone ? 1 : (wide ? w * 0.7 : w) < 1000 ? 3 : 5); const extra = sorted.filter((b) => !visible.includes(b));

  const stats = schema && row ? (form.stats || []).map((s) => {
    if (s.if && !matches(schema, row, s.if, me.id)) return null; if (s.tally) { const n = (tally.data || {})[s.label]; return { ...s, n: n || 0, show: n === undefined ? '' : String(n) }; } const what = s.field || s.count || s.relation; if (!what) return { ...s, n: 1, show: '' };
    const c = field(schema, what); if (!c) return null; const v = unwrap(c, row[c.id]);
    const n = s.field || s.count ? num(v) : linkCount(v); return { ...s, n, show: s.field ? text(c, v, { symbol: symbolOf(schema, action, row, c) }) : String(n) };
  }).filter((s) => s && (s.always || s.n)) : [];
  const openStat = async (s) => {
    const rc = s.relation ? field(schema, s.relation) : null; const place = rc ? wsName(rc.to) || rc.to : s.ws; if (!place) return; const target = (s.to && getAction(s.to, entry.module)) || actionFor(place, entry.module); // s.ws: no relation, only `where`
    if (rc && linkCount(row[rc.id]) === 1 && s.n === 1 && !s.asList && !s.where) { setOpening(s.label); const one = await newest(rc, row[rc.id]).catch(() => null); if (alive.current) setOpening(''); if (one) { openRecord(rc.to, one.id, one.name, { action: target.key[0] === '~' ? undefined : `${target.module}.${target.key}` }); return; } }
    if (s.tally && s.n === 1 && !s.asList) { setOpening(s.label); const [ts, one] = await Promise.all([getSchema(place), search({ ws: place, domain: fill(s.where, schema, row), size: 1 })]).catch(() => []); if (alive.current) setOpening(''); const x = one && one.rows[0]; if (x) { openRecord(ts.id, x.rowid, text(ts.titleField, x[ts.titleField.id]), { action: target.key[0] === '~' ? undefined : `${target.module}.${target.key}` }); return; } }
    let full = row; // a table of related records arrives as a number: where a condition names it, its records are asked for
    for (const c of varsIn(s.where).map((n) => field(schema, n)).filter((x) => x && kind(x) === 'rels' && linkCount(row[x.id]) && !links(row[x.id]).length)) { setOpening(s.label); const r = await related(schema.id, entry.rowId, c.id, { size: 200 }).catch(() => ({ rows: [] })); if (!alive.current) return; setOpening(''); full = { ...full, [c.id]: r.rows.map((x) => ({ sid: x.rowid })) }; }
    openAction(target, { title: s.label, domain: s.where ? fill(s.where, schema, full) : [...(rc.back ? [[rc.back, '=', entry.rowId]] : []), ...fill(s.domain || [], schema, row)], only: true, groups: s.groups, values: rc && rc.back ? { [rc.back]: JSON.stringify([{ sid: entry.rowId, name: title }]) } : undefined });
  };
  const statRow = stats.length > 0 && <div className="dk-stats">{stats.map((s) => <button type="button" key={s.label} className="dk-stat" onClick={() => openStat(s)} disabled={!s.relation && !s.ws}>{opening === s.label ? <Spin size={18} /> : <Icon name={s.icon || 'list'} size={20} />}<span>{s.show && <b>{s.show}</b>}<em>{s.label}</em></span></button>)}</div>;
  const ribbon = row && schema && (form.ribbons || []).find((r) => matches(schema, row, r.when, me.id)); const star = schema && form.stars && field(schema, form.stars); const rate = star && row && starsOf(star, unwrap(star, row[star.id]));
  const picC = schema && form.image && field(schema, form.image); const pic = picC && row && picture(picC, row[picC.id]); const banners = row && schema ? (form.banners || []).filter((b) => matches(schema, row, b.when, me.id)) : [];
  const onStar = async (n) => { const cell = starCell(star, n); setFresh({ ...row, [star.id]: cell.value }); try { await write(schema.id, row.rowid, [cell]); } catch (e) { setFresh(null); notify(e.message, 'danger'); } };
  const onNew = schema && schema.allowAdd && action.create !== false ? () => openNewWindow(schema, toValues(schema, action.defaults), (r) => r && r.rowid && openRecord(schema.id, r.rowid, '')) : null;
  const autoTabs = () => form.tabs.map((t) => ({ ...t, groups: t.groups && t.groups.map((g) => g.filter((id) => has(row[id]))) })).filter((t) => t.list || (t.groups || []).some((g) => g.length));
  const tagC = schema && form.tags && field(schema, form.tags);
  return (
    <>
      <ControlPanel onNew={onNew} left={row && <button type="button" className="dk-btn edit" onClick={edit} title={row._edit ? 'Edit (e)' : 'Open (e)'}><Icon name={row._edit ? 'edit' : 'file'} size={14} /><span>{row._edit ? 'Edit' : 'Open'}</span></button>}
        gear={<Drop className="dk-btn ghost icon" title="Actions" button={<Icon name="gear" size={14} />}><Item icon={row && !row._edit ? 'file' : 'edit'} onClick={edit}>{row && !row._edit ? 'Open' : 'Edit'}</Item><Item icon="refresh" onClick={() => changed(entry.ws)}>Refresh</Item>{sorted.map((b) => <Item key={b.id} icon="play" onClick={() => press(b)}>{b.name}</Item>)}</Drop>}
        fit centre={!phone && statRow} right={ids.length > 1 && at >= 0 && <Pager from={at + 1} to={at + 1} total={ids.length} onPrev={step(-1)} onNext={step(1)} />} />
      <div className={cx('dk-formwrap', wide && form.chatter !== false && 'wide')}>
        <div className="dk-form">
          {!row || !schema ? <div className="dk-sheet bones"><Bone w="35%" h={26} /><div className="dk-groups"><div>{[1, 2, 3, 4].map((i) => <Bone key={i} w={`${50 + i * 8}%`} />)}</div><div>{[1, 2, 3, 4].map((i) => <Bone key={i} w={`${70 - i * 7}%`} />)}</div></div><Bone h={120} /></div> : (
            <>
              <div className="dk-statusbar">
                <div className={cx('dk-acts', btn.first && 'wait')}>{busy ? <span className="dk-working"><Spin size={14} /> {busy}…</span> : <>
                  {visible.map((b, i) => <button type="button" key={b.id} className={cx('dk-btn', i === 0 && (b.own || first.includes(b.id) || !first.length) ? 'primary' : 'second')} title={b.desc} onClick={() => press(b)}>{b.name}</button>)}
                  {extra.length > 0 && <Drop className="dk-btn second" button={<>{phone && !visible.length ? 'Actions' : 'More'} <Icon name="caret" size={16} /></>}>{extra.map((b) => <Item key={b.id} title={b.desc} onClick={() => press(b)}>{b.name}</Item>)}</Drop>}</>}</div>
                <StatusBar schema={schema} conf={form.status} row={row} phone={phone} onMoved={async () => { changed(entry.ws); await sleep(3500); changed(entry.ws); }} />
              </div>
              {phone && statRow}
              {row._locked && <div className="dk-alert info"><Icon name="lock" size={14} /> This record is locked.</div>}
              {banners.map((b, i) => <div key={i} className={'dk-alert ' + (b.tone || 'warning')}>{b.text}{b.field ? ' ' + cellText(schema, action, row, b.field) : ''}</div>)}
              <div className="dk-sheet">
                {ribbon && <span className={'dk-ribbon ' + (ribbon.tone || 'success')}><span>{ribbon.label}</span></span>}
                <div className="dk-head">
                  {form.image && (pic ? <img className="dk-pic" src={pic} alt="" /> : <span className="dk-pic none">{form.person ? <Avatar person={{ name: title }} size={90} /> : <Icon name="box" size={40} />}</span>)}
                  <div className="dk-headline">
                    {form.over && <span className="dk-over">{typeof form.over === 'string' ? form.over : form.over.map((r) => cellText(schema, action, row, r)).filter(Boolean).join(' ')}</span>}
                    <h1>{star && <Stars value={rate.value} max={Number(form.maxStars) || rate.max || 1} size={22} onChange={mayWrite(star) && row._edit ? onStar : undefined} />}{title}</h1>
                    {form.highlights && <div className="dk-high">{form.highlights.map((h) => { const c = column(schema, h, action); return c ? <span key={c.key} className={cx(c.small && 'small')}>{c.showLabel !== false && <em>{c.label}</em>}<b>{c.before && <i>{c.before}</i>}{has(row[c.c.id]) ? <FormValue schema={schema} action={action} row={row} col={c} /> : (c.num ? (c.money ? money(0, symbolOf(schema, action, row, c.c)) : '0') : '—')}{c.after}</b></span> : null; })}</div>}
                    {form.subtitle && <div className="dk-subt">{form.subtitle.map((r) => cellText(schema, action, row, r)).filter(Boolean).join(' · ')}</div>}
                    {tagC && links(row[tagC.id]).length > 0 && <div className="dk-tags">{links(row[tagC.id]).map((x) => <Tag key={x.id}>{x.name}</Tag>)}</div>}
                  </div>
                </div>
                <div className="dk-groups">{(form.groups || []).map((g, i) => <Group key={i} schema={schema} action={action} row={row} group={form.auto ? g.filter((id) => has(row[id])) : g} />)}</div>
                {(form.tabs || []).length > 0 && <Notebook key={entry.rowId} schema={schema} action={action} row={row} mem={entry.mem} tabs={form.auto ? autoTabs() : form.tabs} />}
              </div>
            </>)}
        </div>
        {form.chatter !== false && schema && row && <Chatter key={entry.rowId} schema={schema} row={row} title={title} onEdit={edit} />}
      </div>
      {part && DASH[part.dash] && React.createElement(DASH[part.dash], { schema, row, title, conf: part, onClose: () => setPart(null) })}
      {wiz && <Wizard b={wiz} schema={schema} row={row} onClose={() => setWiz(null)} onDone={(name) => { setWiz(null); follow(name, row); }} />}
    </>);
}
