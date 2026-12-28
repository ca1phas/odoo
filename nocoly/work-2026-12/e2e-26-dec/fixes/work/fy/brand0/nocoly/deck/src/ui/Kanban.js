// Cards, in columns or free. A card is dragged only where the app lets this user change the field by hand.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.js';
import Cell, { symbolOf } from './Cell.js';
import { ActivityMark } from './Activities.js';
import { Avatar, Badge, Bone, Drop, Item, Tag, Stars, cx, useDeck } from './kit.js';
import { column, getAction } from '../engine/actions.js';
import { store } from '../engine/search.js';
import { groupRows, groupKey, offered, stages, sumOf, useLoad, worst, write } from '../hap/rows.js';
import { field, mayWrite, parseRef } from '../hap/schema.js';
import { fill, heldBy, matches } from '../hap/filter.js';
import { has, kind, links, linkCount, money, num, people, picture, short, starCell, starsOf, text, unwrap, choices } from '../hap/format.js';
import { changed, me, openRecordWindow, sleep } from '../hap/api.js';

export function Card({ schema, action, row, onOpen, acts, onStar, className, hold }) {
  const { openRecord } = useDeck(); const k = action.kanban || {}; const val = (r) => { const c = field(schema, r); return c ? unwrap(c, row[c.id]) : ''; };
  const t = field(schema, k.title || schema.titleField.id); const title = t ? text(t, row[t.id]) : ''; const amount = k.amount && column(schema, k.amount, action); const cash = amount && has(row[amount.c.id]) && (num(row[amount.c.id]) || k.zero);
  const lines = (k.lines || []).map((r) => column(schema, r, action)).filter((c) => c && (!c.if || matches(schema, row, c.if, me.id)) && (c.kind === 'rels' ? linkCount(row['rq' + c.c.id] ?? row[c.c.id]) : has(row[c.c.id])));
  const tags = k.tags ? (() => { const c = field(schema, k.tags); if (!c) return []; return kind(c) === 'opts' || kind(c) === 'opt' ? choices(c, row[c.id]).map((o) => o.value) : links(row[c.id]).map((x) => x.name); })() : [];
  const star = k.stars && field(schema, k.stars); const who = k.avatar ? people(val(k.avatar))[0] : null; const badge = k.badge && column(schema, k.badge, action); const pic = k.image ? picture(field(schema, k.image), val(k.image)) : ''; const rate = star && starsOf(star, val(k.stars));
  const ribbon = (k.ribbons || []).find((r) => matches(schema, row, r.when, me.id));
  // a card that opens another list keeps its own record one press away, as Odoo's "Settings" on a project
  const other = action.open && action.open.to && getAction(action.open.to, action.module);
  return (
    <article className={cx('dk-card', className, k.image && 'pic')} onClick={(e) => { if (!e.target.closest('button,a,.dk-stars')) onOpen(row); }} onPointerDown={hold} data-row={row.rowid}>
      {ribbon && <span className={'dk-ribbon small ' + (ribbon.tone || 'success')}><span>{ribbon.label}</span></span>}
      {k.image && <aside>{pic ? <img src={pic} alt="" loading="lazy" /> : <span className="dk-nopic" aria-hidden="true">{k.person ? <Avatar person={{ name: title }} size={64} /> : <Icon name="box" size={28} />}</span>}</aside>}
      <main>
        <div className="dk-card-h"><strong>{title || 'Unnamed'}</strong>{cash && k.amountRight ? <b className="amt">{money(row[amount.c.id], symbolOf(schema, action, row, amount.c))}</b> : null}
          {other && <Drop align="end" className="dk-btn ghost icon dk-card-more" title="More" button={<Icon name="dots" size={15} />}><Item onClick={() => onOpen(row)}>{other.title}</Item><Item icon="gear" onClick={() => openRecord(schema.id, row.rowid, title)}>Settings</Item><Item icon={row.allowedit === false ? 'file' : 'edit'} onClick={() => openRecordWindow(schema, row.rowid)}>{row.allowedit === false ? 'Open' : 'Edit'}</Item></Drop>}</div>
        {cash && !k.amountRight ? <div className="dk-card-amt">{amount.money ? money(row[amount.c.id], symbolOf(schema, action, row, amount.c)) : <Cell col={amount} row={row} schema={schema} action={action} />}</div> : null}
        {lines.map((c) => <div key={c.key} className={cx('dk-card-l', 'k-' + c.kind)}>{c.icon && <Icon name={c.icon} size={13} className="muted" />}{c.showLabel && <span className="muted">{c.label}: </span>}<Cell col={c} row={row} schema={schema} action={action} /></div>)}
        {tags.length > 0 && <div className="dk-tags">{tags.map((x) => <Tag key={x}>{x}</Tag>)}</div>}
        {(star || k.activity || who || badge) && <footer>{star && <Stars value={rate.value} max={Number(k.maxStars) || rate.max || 3} onChange={onStar && mayWrite(star) ? (n) => onStar(row, star, n) : undefined} />}{k.activity && <ActivityMark acts={acts && acts[row.rowid]} schema={schema} rowId={row.rowid} title={title} />}<span className="grow" />{badge && has(row[badge.c.id]) && <Cell col={{ ...badge, widget: badge.widget || 'badge' }} row={row} schema={schema} action={action} />}{who && <Avatar person={who} size={24} />}</footer>}
      </main>
    </article>);
}
export function Cards({ schema, action, rows, onOpen, acts, onStar, loading }) {
  return <div className={cx('dk-cards', loading && 'busy')}>{rows.map((r) => <Card key={r.rowid} {...{ schema, action, row: r, onOpen, acts, onStar }} />)}{Array.from({ length: 6 }, (_, i) => <div key={i} className="dk-card ghost" />)}</div>;
}
export const KanbanBones = () => <div className="dk-kanban bones">{[4, 3, 5, 2].map((n, i) => <section key={i} className="dk-col"><header><Bone w="45%" h={16} /></header><Bone h={6} />{Array.from({ length: n }, (_, j) => <div key={j} className="dk-card"><main><Bone w="70%" h={13} /><Bone w="40%" /><Bone w="55%" /></main></div>)}</section>)}</div>;

const noneFirst = (l) => l.slice().sort((a, b) => (b.key === '') - (a.key === '')); // as in Odoo
const BAR = [['planned', 'success', 'Planned'], ['today', 'warning', 'Today'], ['overdue', 'danger', 'Overdue']];
export default function Kanban({ schema, action, rows, groupBy, onOpen, acts, onNew, loading, domain }) {
  const { notify } = useDeck(); const k = action.kanban || {}; const p = parseRef(groupBy); const g = field(schema, groupBy); const gk = kind(g);
  const setup = parseRef(k.groupBy || '').name === p.name ? k.columns : null; const foldKey = `fold:${me.id}:${action.module}.${action.key}:${g ? g.id : ''}`;
  const [moved, setMoved] = useState({}); const [stars, setStars] = useState({}); const [more, setMore] = useState({}); const [seg, setSeg] = useState({}); const [folds, setFolds] = useState(() => store.get(foldKey, {})); const box = useRef(null); const drag = useRef(null); const [over, setOver] = useState(''); const [may, setMay] = useState(null);
  // The columns: every option, or the stages the module file offers, in the app's order, and those a card stands in. A stage
  // that depends on the record ('$Project') is a column where the page itself is about that one project, as in Odoo.
  const held = heldBy(schema, domain); const all = useLoad(async () => { if (gk !== 'rel' || !setup) return null; const [list, free] = await Promise.all([stages(g, setup), offered(g, setup, schema, held)]); return { list, free }; }, [g && g.to, !!setup, setup && fill(setup.domain, schema, held)], { on: !!g });
  useEffect(() => { setMoved({}); setStars({}); }, [rows]);
  const cols = useMemo(() => {
    if (!g) return []; const put = rows.map((r) => (moved[r.rowid] ? { ...r, [g.id]: gk === 'rel' ? [{ sid: moved[r.rowid].key, name: moved[r.rowid].label }] : JSON.stringify([moved[r.rowid].key]) } : r)).map((r) => (stars[r.rowid] ? { ...r, ...stars[r.rowid] } : r));
    const got = groupRows(g, put, p.interval); let base = null;
    if (all.data) { const { list, free } = all.data; const used = new Set(rows.concat(put).flatMap((r) => groupKey(g, r).map((x) => x.key))); base = free ? list.filter((s) => free.has(s.key) || used.has(s.key)) : list; } else if (gk === 'opt' && !action.kanban?.onlyUsed) base = (g.options || []).map((o) => ({ key: o.key, label: o.value }));
    if (!base) return noneFirst(got); const by = Object.fromEntries(got.map((x) => [x.key, x])); const known = new Set(base.map((b) => b.key));
    return noneFirst(base.map((b) => ({ ...b, rows: (by[b.key] || {}).rows || [] })).concat(got.filter((x) => !known.has(x.key))));
  }, [rows, moved, stars, all.data, g && g.id, p.interval]); // eslint-disable-line
  // only the board's own stage, and only when the module file says that people change it by hand
  const canDrag = !!(g && k.drag === true && parseRef(k.groupBy || '').name === p.name && mayWrite(g) && g.type !== 30 && (gk === 'opt' || gk === 'rel'));
  const folded = (c) => (c.key in folds ? folds[c.key] : !!c.fold); const flip = (c) => setFolds((f) => { const n = { ...f, [c.key]: !folded(c) }; store.set(foldKey, n); return n; });

  const drop = async (row, to) => {
    if (!to || !to.key || groupKey(g, row, p.interval).some((x) => x.key === to.key)) return; // nobody pulls a card out of all stages
    if (setup && setup.domain) { // the stage must be one of this record's own
      let own; try { own = await offered(g, setup, schema, row); } catch (e) { notify(e.message, 'danger', `Not moved to ${to.label}`); return; }
      if (!own.has(to.key)) { const l = all.data.list.filter((s) => own.has(s.key)).map((s) => s.label); notify(l.length ? `Its stages are: ${l.join(', ')}.` : 'It has no stages to choose from.', 'warning', `Not moved to ${to.label}`); return; }
    }
    setMoved((m) => ({ ...m, [row.rowid]: to }));
    try {
      await write(schema.id, row.rowid, [{ controlId: g.id, type: g.type, value: to.key ? JSON.stringify(gk === 'rel' ? [{ sid: to.key, name: to.label }] : [to.key]) : (gk === 'rel' ? '[]' : '') }]);
      [3500, 9000].forEach(async (ms) => { await sleep(ms); changed(schema.id); }); // the app's workflows follow some seconds later
    } catch (e) { setMoved((m) => { const n = { ...m }; delete n[row.rowid]; return n; }); notify(e.message, 'danger', `Not moved to ${to.label}`); }
  };
  const star = async (row, c, n) => { const cell = starCell(c, n); setStars((s) => ({ ...s, [row.rowid]: { [c.id]: cell.value } })); try { await write(schema.id, row.rowid, [cell]); } catch (e) { setStars({}); notify(e.message, 'danger'); } };
  // Our own drag: a tilted copy follows the pointer, touch starts it with a long press.
  const hold = (row) => (e) => {
    if (!canDrag || e.button !== 0 || e.target.closest('button,a')) return; const el = e.currentTarget; const x0 = e.clientX; const y0 = e.clientY; const touch = e.pointerType === 'touch'; let ghost = null; let timer = null; let last = '';
    const start = () => { const b = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.className += ' dk-ghost'; Object.assign(ghost.style, { width: b.width + 'px', left: b.left + 'px', top: b.top + 'px' }); document.body.appendChild(ghost); el.classList.add('lifted'); document.body.classList.add('dk-dragging'); drag.current = row; if (setup && setup.domain) offered(g, setup, schema, row).then((s) => { if (drag.current === row) setMay(s); }, () => {}); };
    const move = (ev) => {
      const dx = ev.clientX - x0; const dy = ev.clientY - y0; if (!ghost) { if (Math.hypot(dx, dy) < 6) return; if (touch) { stop(); return; } start(); }
      ev.preventDefault(); ghost.style.transform = `translate(${dx}px,${dy}px) rotate(-3deg)`;
      const hit = document.elementFromPoint(ev.clientX, ev.clientY); const col = hit && hit.closest('[data-g]'); const id = col ? col.dataset.g : ''; if (id !== last) { last = id; setOver(id); }
      const area = box.current; if (area) { const b = area.getBoundingClientRect(); if (ev.clientX > b.right - 60) area.scrollLeft += 14; else if (ev.clientX < b.left + 60) area.scrollLeft -= 14; if (ev.clientY > b.bottom - 50) area.scrollTop += 14; else if (ev.clientY < b.top + 50) area.scrollTop -= 14; }
    };
    const stop = () => { clearTimeout(timer); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', stop); window.removeEventListener('touchmove', still); if (ghost) ghost.remove(); el.classList.remove('lifted'); document.body.classList.remove('dk-dragging'); setOver(''); setMay(null); setTimeout(() => { drag.current = null; }, 50); };
    const up = () => { const to = ghost && last && cols.find((c) => 'g' + c.key === last); stop(); if (to) drop(row, to); };
    const still = (ev) => { if (ghost) ev.preventDefault(); };
    if (touch) timer = setTimeout(start, 350); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', stop); window.addEventListener('touchmove', still, { passive: false });
  };
  if (gk === 'rel' && setup && all.first) return <KanbanBones />;
  const sum = k.sum !== undefined ? k.sum : k.amount; const sumC = sum && field(schema, sum); const cash = sum && column(schema, sum, action);
  return (
    <div className={cx('dk-kanban', loading && 'busy')} ref={box}><div className="dk-cols">
      {cols.map((c) => {
        const st = (r) => worst(acts && acts[r.rowid]); const list = seg[c.key] ? c.rows.filter((r) => (seg[c.key] === 'none' ? !st(r) : st(r) === seg[c.key])) : c.rows; const n = more[c.key] || 40;
        if (folded(c)) return <section key={c.key} className={cx('dk-col folded', over === 'g' + c.key && 'over', may && !may.has(c.key) && 'no')} data-g={'g' + c.key} onClick={() => flip(c)} title="Unfold"><span className="dk-unfold"><Icon name="fold" size={15} /></span><h3>{c.label}</h3><em>{c.rows.length}</em></section>;
        return (
          <section key={c.key} className={cx('dk-col', over === 'g' + c.key && 'over', may && !may.has(c.key) && 'no')} data-g={'g' + c.key}>
            <header><h3 title={c.label}>{c.avatar !== undefined && <Avatar person={{ name: c.label, avatar: c.avatar }} size={22} />}{c.label}</h3><button type="button" className="dk-btn ghost icon fold" title="Fold" onClick={() => flip(c)}><Icon name="fold" size={15} /></button>{onNew && k.quickCreate !== false && (gk === 'rel' || gk === 'opt') && g.type !== 30 && c.key && (!all.data || !all.data.free || all.data.free.has(c.key)) && <button type="button" className="dk-btn ghost icon" title="Create in this column" onClick={() => onNew({ [g.id]: gk === 'rel' ? JSON.stringify([{ sid: c.key, name: c.label }]) : JSON.stringify([c.key]) })}><Icon name="plus" size={16} /></button>}</header>
            <div className="dk-bar">{(k.activity || k.progress) ? <div className="dk-bar-t">{BAR.map(([s, tone, label]) => { const m = c.rows.filter((r) => st(r) === s).length; return m ? <button type="button" key={s} className={cx(tone, seg[c.key] === s && 'on')} style={{ width: `${(m / c.rows.length) * 100}%` }} title={`${m} ${label}`} onClick={() => setSeg({ ...seg, [c.key]: seg[c.key] === s ? '' : s })} /> : null; })}</div> : <span className="grow" />}
              <b title={sumC ? money(sumOf(sumC, list)) : undefined}>{sumC ? (cash && cash.money ? `RM\u00a0${short(sumOf(sumC, list))}` : short(sumOf(sumC, list))) : c.rows.length}</b></div>
            <div className="dk-stack">{list.slice(0, n).map((r) => <Card key={r.rowid} {...{ schema, action, row: r, acts }} onStar={star} hold={hold(r)} className={canDrag ? 'canDrag' : ''} onOpen={(x) => { if (!drag.current) onOpen(x, c.rows); }} />)}
              {list.length > n && <button type="button" className="dk-btn block" onClick={() => setMore({ ...more, [c.key]: n + 40 })}>Load more... ({list.length - n} remaining)</button>}</div>
          </section>);
      })}
    </div></div>);
}
export { Badge };
