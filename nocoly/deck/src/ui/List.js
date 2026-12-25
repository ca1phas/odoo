// The list: sort, tick, group and fold, sums, columns to choose. One page of rows, or all of them in groups.
import React, { useMemo, useState } from 'react';
import Icon from './Icon.js';
import Cell, { symbolOf } from './Cell.js';
import { ActivityMark } from './Activities.js';
import { Drop, Item, cx, Bone, isPhone, useWidth } from './kit.js';
import { columns } from '../engine/actions.js';
import { store } from '../engine/search.js';
import { groupRows, sumOf } from '../hap/rows.js';
import { field, parseRef } from '../hap/schema.js';
import { matches } from '../hap/filter.js';
import { money, number, kind, date, datetime } from '../hap/format.js';
import { me } from '../hap/api.js';

export function useColumns(schema, action) {
  const all = useMemo(() => columns(schema, action), [schema, action.key, action.module]); const key = `cols:${me.id}:${action.module}.${action.key}`;
  const [off, set] = useState(() => store.get(key, null) || all.filter((c) => c.optional === 'hide').map((c) => c.key));
  const flip = (k) => set((l) => { const n = l.includes(k) ? l.filter((x) => x !== k) : l.concat(k); store.set(key, n); return n; });
  return { cols: all.filter((c) => !c.optional || !off.includes(c.key)), choice: all.filter((c) => c.optional), off, flip };
}
// Room for each kind of value and for a few short things; texts share what is left. The table scrolls only when even the
// least does not fit. In pixels: a table that gets percentages gives every text the same room.
const ROOM = { date: 96, datetime: 176, num: 92, money: 128, bool: 84, star: 118, phone: 136, user: 196, dept: 150 };
const SMALL = { unit: 96, uom: 96, currency: 104, number: 150, reference: 150, code: 120 };
export function widths(cols, phone, W, press) {
  if (phone) return null; const least = (c) => Math.min(200, c.label.length * 7.8 + 44);
  const list = cols.map((c, i) => { if (c.width) return { px: Math.max(c.width, least(c)) }; if (c.widget === 'activity') return { px: 160 }; if (c.widget === 'remaining') return { px: Math.max(112, least(c)) }; const k = c.money ? 'money' : c.kind; if (!c.num && SMALL[c.label.toLowerCase()]) return { px: SMALL[c.label.toLowerCase()] }; if (k === 'opt') return { px: Math.max(132, least(c)) }; if (ROOM[k]) return { px: Math.max(ROOM[k], least(c)) }; return { min: Math.max(i === 0 ? 190 : 130, least(c)), share: i === 0 ? 2 : k === 'rel' || k === 'text' ? 1.2 : 1 }; });
  if (!list.some((x) => x.share)) list[0] = { min: list[0].px, share: 1 };
  const min = list.reduce((a, x) => a + (x.px || x.min), 0) + 76 + press; const free = Math.max(0, W - 18 - min); const shares = list.reduce((a, x) => a + (x.share || 0), 0); // 18: the scroll bar
  return { min, px: list.map((x) => x.px || Math.floor(x.min + (free * x.share) / shares)) };
}
function Sum({ col, rows, schema, action }) {
  if (!col.sum || !rows.length) return null;
  if (col.money) { const s = new Set(rows.map((r) => symbolOf(schema, action, r, col.c))); if (s.size > 1) return <span title="Different currencies cannot be added up">—</span>; return money(sumOf(col.c, rows), [...s][0]); }
  return number(sumOf(col.c, rows), Math.min(col.c.dot || 0, 2));
}
const PRESS = (list) => (list || []).reduce((a, b) => a + (b.name || b).length * 7.6 + 26, 18);
export default function List({ schema, action, rows, groups, loading, sort, setSort, sel, setSel, onOpen, acts, onStar, cp, rowButtons }) {
  const { cols, choice, off, flip } = useColumns(schema, action); const [open, setOpen] = useState({}); const phone = isPhone();
  const tones = (action.list || {}).tones || []; const toneOf = (r) => tones.filter((t) => matches(schema, r, t.when, me.id)).map((t) => 't-' + t.tone).join(' ');
  const by = (c) => { if (!c.c) return; const cur = sort[0]; const same = cur && field(schema, cur.f) === c.c; setSort([{ f: c.c.id, desc: same ? !cur.desc : false }]); };
  const sorted = (c) => { const cur = sort[0]; return c.c && cur && field(schema, cur.f) === c.c ? (cur.desc ? 'desc' : 'asc') : ''; };
  const shown = groups ? rows : rows; const allOn = shown.length > 0 && shown.every((r) => sel.includes(r.rowid)); const picked = sel.length ? rows.filter((r) => sel.includes(r.rowid)) : rows;
  const tick = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : sel.concat(id));
  const W = useWidth(); const press = rowButtons ? PRESS((action.list || {}).buttons) : 0; const room = widths(cols, phone, W, press);
  const width = cols.length + 2 + (rowButtons ? 1 : 0);
  const line = (r, list) => (
    <tr key={r.rowid} className={cx('dk-row', toneOf(r), sel.includes(r.rowid) && 'sel')} onClick={(e) => { if (!e.target.closest('button,input,a')) onOpen(r, list); }}>
      <td className="dk-c-tick" onClick={(e) => { e.stopPropagation(); tick(r.rowid); }}><input type="checkbox" readOnly checked={sel.includes(r.rowid)} aria-label="Select this record" /></td>
      {cols.map((c, i) => <td key={c.key} className={cx(c.num && 'num', i === 0 && 'first', 'k-' + (c.kind || 'x'), c.bold && 'b')} data-l={c.label}>{c.widget === 'activity' ? <ActivityMark acts={acts && acts[r.rowid]} schema={schema} rowId={r.rowid} withText /> : (!c.if || matches(schema, r, c.if, me.id)) && <Cell col={c} row={r} schema={schema} action={action} list onStar={onStar && ((f, n) => onStar(r, f, n))} />}</td>)}
      {rowButtons && <td className="dk-c-btn">{rowButtons(r)}</td>}<td className="dk-c-opt" />
    </tr>);
  // groups inside groups, each fold remembered by its path
  const tree = (list, level, path) => {
    if (!groups || level >= groups.length) { const n = open['n' + path] || 80; return [...list.slice(0, n).map((r) => line(r, list)), list.length > n ? <tr key={'more' + path} className="dk-more"><td colSpan={width}><button type="button" className="dk-link" onClick={() => setOpen({ ...open, ['n' + path]: n + 80 })}>Load more... ({list.length - n} remaining)</button></td></tr> : null]; }
    const p = parseRef(groups[level]); const c = field(schema, groups[level]); if (!c) return [];
    return groupRows(c, list, p.interval).flatMap((g) => { const id = path + '/' + g.key; const on = !!open[id]; const first = cols.findIndex((x) => x.sum); const span = (first < 0 ? cols.length : Math.max(first, 1)) + 1; return [
      <tr key={id} className={'dk-group l' + level} onClick={() => setOpen({ ...open, [id]: !on })}><th colSpan={span} style={{ paddingLeft: 16 + level * 20 }}><Icon name={on ? 'caret' : 'caretRight'} size={13} /><span>{g.label}</span> <em>({g.rows.length})</em></th>
        {cols.slice(span - 1).map((x) => <td key={x.key} className={cx(x.num && 'num')}><Sum col={x} rows={g.rows} schema={schema} action={action} /></td>)}{rowButtons && <td />}<td /></tr>,
      ...(on ? tree(g.rows, level + 1, id) : [])]; });
  };
  return (
    <div className={cx('dk-listbox', loading && 'busy')}>
      <table className={cx('dk-list', phone ? 'phone' : 'fixed')} style={room ? { minWidth: room.min } : undefined}>
        {room && <colgroup><col style={{ width: 40 }} />{room.px.map((x, i) => <col key={cols[i].key} style={{ width: x }} />)}{rowButtons && <col style={{ width: press }} />}<col style={{ width: 36 }} /></colgroup>}
        <thead><tr><th className="dk-c-tick"><input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? [] : shown.map((r) => r.rowid))} aria-label="Select all" /></th>
          {cols.map((c) => <th key={c.key} className={cx(c.num && 'num', c.c && 'sortable', sorted(c) && 'sorted')} onClick={() => by(c)} title={c.c && c.c.desc ? c.c.desc : c.label}><span className="dk-th">{c.label}{c.c && <Icon name={sorted(c) === 'desc' ? 'down' : 'up'} size={12} className="dk-sort" />}</span></th>)}
          {rowButtons && <th />}<th className="dk-c-opt">{choice.length > 0 && <Drop align="end" className="dk-btn ghost icon" title="Optional columns" button={<Icon name="sliders" size={14} />}>{choice.map((c) => <Item key={c.key} keep on={!off.includes(c.key)} onClick={() => flip(c.key)}>{c.label}</Item>)}</Drop>}</th></tr></thead>
        <tbody>{groups ? tree(rows, 0, '') : rows.map((r) => line(r, rows))}
          {!groups && rows.length > 0 && rows.length < 4 && Array.from({ length: 4 - rows.length }, (_, i) => <tr key={'e' + i} className="dk-blank"><td colSpan={width}>&nbsp;</td></tr>)}</tbody>
        {cols.some((c) => c.sum) && rows.length > 0 && <tfoot><tr><td />{cols.map((c) => <td key={c.key} className={cx(c.num && 'num')}><Sum col={c} rows={picked} schema={schema} action={action} /></td>)}{rowButtons && <td />}<td /></tr></tfoot>}
      </table>
      {cp}
    </div>);
}
export const ListBones = ({ n = 12 }) => <div className="dk-listbox bones">{Array.from({ length: n }, (_, i) => <div key={i}><Bone w="16px" h={14} /><Bone w={`${18 + ((i * 7) % 12)}%`} /><Bone w={`${14 + ((i * 5) % 10)}%`} /><Bone w="12%" /><Bone w={`${10 + ((i * 3) % 8)}%`} /><Bone w="8%" /></div>)}</div>;
export { date, datetime, kind };
