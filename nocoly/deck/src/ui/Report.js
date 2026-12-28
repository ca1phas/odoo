// Graph and pivot. Both work on all matching rows, so a number here is the sum of the records behind it.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.js';
import { Drop, Item, Divider, cx, Problem, Empty, Bone } from './kit.js';
import { fieldsOf, measures } from '../engine/actions.js';
import { useKept } from '../engine/search.js';
import { CAP, groupKey, groupRows, searchAll, sumOf, useLoad } from '../hap/rows.js';
import { field, parseRef } from '../hap/schema.js';
import { addDays, bucket, kind, money, number, short } from '../hap/format.js';

// The brand's blue scale and greys, dark and light in turn, so that two parts side by side differ also for somebody who does not see colours well.
export const COLORS = ['#1677FF', '#082C5E', '#71ABFC', '#004DBA', '#9EC5FC', '#4E535C', '#4391FD', '#003B8D', '#C1C7CF', '#0060E7', '#767A80', '#CADFFD'];
export const MARKS = ['#1677FF', '#767A80', '#082C5E', '#71ABFC', '#4E535C', '#004DBA', '#4391FD', '#003B8D']; // for the calendar, which mixes them with white: the palest would be gone
export const COLOR_LATE = 'var(--danger)', COLOR_NOW = COLORS[0], COLOR_LATER = COLORS[4]; // a state, not a series: red only for what is late
const val = (m, rows) => (m.key === '#' ? rows.length : m.avg ? (rows.length ? sumOf(m.c, rows) / rows.length : 0) : sumOf(m.c, rows));
const show = (m, v) => (m.key === '#' ? number(v, 0) : m.money ? money(v) : number(v, Math.min((m.c && m.c.dot) || 0, 2)));
const nameOf = (r) => { const p = parseRef(r); return (p.label || p.name).trim() + (p.interval ? ` (${p.interval})` : ''); };
function groupable(schema, action, st) {
  const seen = new Set();
  return [...(st.groups || []), ...((action.search || {}).groupBy || [])].filter((r) => { const c = field(schema, r); if (!c || seen.has(c.id)) return false; seen.add(c.id); return true; });
}
function useRows(schema, action, domain, q, refs, ms) {
  const lean = { ...action, kanban: undefined, list: { columns: [schema.titleField.id] } };
  return useLoad(() => searchAll({ ws: schema.id, domain, q, groups: refs, fields: fieldsOf(schema, lean, [...refs, ...ms.filter((m) => m.c).map((m) => m.c.id)]) }), [schema.id, domain, q, refs, ms.map((m) => m.key)]);
}
const Limit = ({ data }) => (data && data.total > CAP ? <div className="dk-alert info">Only the first {number(CAP, 0)} of {number(data.total, 0)} records are counted here. Filter to see fewer.</div> : null);
const Measures = ({ list, on, pick, many }) => (
  <Drop className="dk-btn primary" button={<>Measures <Icon name="caret" size={16} /></>}>
    {list.filter((m) => m.key !== '#').map((m) => <Item key={m.key} keep={many} on={on.includes(m.key)} onClick={() => pick(m.key)}>{m.label}</Item>)}{list.length > 1 && <Divider />}<Item keep={many} on={on.includes('#')} onClick={() => pick('#')}>Count</Item>
  </Drop>);

// ---------- graph ----------
function useSize(ref) {
  const [s, set] = useState({ w: 0, h: 0 });
  useEffect(() => { if (!ref.current) return undefined; const el = ref.current; const o = new ResizeObserver(() => { const b = el.getBoundingClientRect(); set({ w: b.width, h: b.height }); }); o.observe(el); return () => o.disconnect(); }, [ref]);
  return s;
}
// A round step for about five lines: 1, 2, 2.5 or 5 times a power of ten; counts never in halves.
function stepFor(span, whole) { const raw = Math.max(span, 1e-9) / 5; const p = 10 ** Math.floor(Math.log10(raw)); const n = raw / p; const s = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; return whole ? Math.max(1, Math.ceil(s)) : s; }
const Tip = ({ tip, w, children }) => <div className="dk-tip" style={{ left: Math.max(4, Math.min(tip.x + 12, w - 190)), top: Math.max(0, tip.y - 54) }}>{children}</div>;
// xs: labels; series: [{label, color, values}]
export function Chart({ type, xs, series, stacked, m, onPick, height, bare }) {
  const ref = useRef(null); const { w, h: seen } = useSize(ref); const h = height || seen; const [tip, setTip] = useState(null);
  const say = (e, i, s) => { const b = ref.current.getBoundingClientRect(); setTip({ x: e.clientX - b.left, y: e.clientY - b.top, i, s }); }; const hit = (i, j) => ({ className: 'hit', onMouseMove: (e) => say(e, i, j), onClick: () => onPick && onPick(i, j) });
  const box = { className: 'dk-chart', ref, style: height ? { height, minHeight: 0 } : undefined, onMouseLeave: () => setTip(null) };
  if (type === 'pie') {
    const s = series[0]; const total = s.values.reduce((a, v) => a + Math.max(0, v), 0); const R = Math.max(40, Math.min(w, h) / 2 - 24); let a0 = -Math.PI / 2; const at = (a) => `${w / 2 + R * Math.cos(a)},${h / 2 + R * Math.sin(a)}`;
    const cuts = s.values.map((v) => { const part = total ? Math.max(0, v) / total : 0; const a1 = a0 + part * Math.PI * 2 - 1e-4; const d = part ? `M${w / 2},${h / 2}L${at(a0)}A${R},${R} 0 ${part > 0.5 ? 1 : 0} 1 ${at(a1)}Z` : ''; a0 = a1; return d; });
    return <div {...box}>{w > 0 && <svg width={w} height={h}>{cuts.map((d, i) => d && <path key={i} d={d} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="1.5" {...hit(i, 0)} />)}</svg>}{tip && <Tip tip={tip} w={w}><b>{xs[tip.i]}</b><span>{show(m, s.values[tip.i])} ({total ? Math.round((s.values[tip.i] / total) * 100) : 0}%)</span></Tip>}</div>;
  }
  const tall = xs.map((_, i) => (stacked ? series.reduce((a, s) => a + Math.max(0, s.values[i]), 0) : Math.max(0, ...series.map((s) => s.values[i])))); const low = Math.min(0, ...series.flatMap((s) => s.values)); const high = Math.max(0, ...tall); const step = stepFor(high - low || 1, m.key === '#'); const top = Math.max(step, Math.ceil(high / step - 1e-9) * step); const bottom = Math.floor(low / step + 1e-9) * step;
  const L = bare ? 4 : 62; const T = bare ? 4 : 10; const wide = xs.length ? Math.max(...xs.map((x) => x.length)) * 6.6 : 0; const skew = !bare && w > 0 && wide > (w - L) / Math.max(1, xs.length); const B = bare ? 18 : skew ? 80 : 28;
  const W = Math.max(10, w - L - (bare ? 4 : 14)); const H = Math.max(10, h - T - B); const y = (v) => T + H - ((v - bottom) / (top - bottom)) * H; const bw = W / Math.max(1, xs.length); const mid = (i) => L + bw * (i + 0.5); const ticks = bare ? [] : Array.from({ length: Math.round((top - bottom) / step) + 1 }, (_, i) => bottom + step * i); const every = Math.max(1, Math.ceil((xs.length * (skew ? 17 : bare ? 34 : 1)) / W));
  const bars = () => xs.map((x, i) => {
    let up = 0; let down = 0; const g = Math.min(bw * 0.8, 90); const n = stacked ? 1 : series.length;
    return series.map((s, j) => { const v = s.values[i]; if (!v) return null; const base = stacked ? (v >= 0 ? up : down) : 0; if (v >= 0) up += v; else down += v; const y1 = y(base + v); const y0 = y(base); return <rect key={`${i}.${j}`} x={mid(i) - g / 2 + (stacked ? 0 : (j * g) / n)} width={Math.max(1, g / n - (n > 1 ? 1 : 0))} y={Math.min(y0, y1)} height={Math.max(1, Math.abs(y0 - y1))} fill={s.color} rx="1" {...hit(i, j)} />; });
  });
  const lines = () => series.map((s, j) => { const p = s.values.map((v, i) => `${mid(i)},${y(v)}`); return <g key={j}><path d={`M${p.join('L')}L${mid(p.length - 1)},${y(bottom)}L${mid(0)},${y(bottom)}Z`} fill={s.color} opacity=".12" /><path d={`M${p.join('L')}`} fill="none" stroke={s.color} strokeWidth="2" />{s.values.map((v, i) => <circle key={i} cx={mid(i)} cy={y(v)} r="4" fill={s.color} {...hit(i, j)} />)}</g>; });
  return (
    <div {...box}>
      {w > 0 && xs.length > 0 && <svg width={w} height={h}>
        {ticks.map((t) => <g key={t}><line x1={L} x2={L + W} y1={y(t)} y2={y(t)} className="grid" /><text x={L - 8} y={y(t) + 4} textAnchor="end">{short(t)}</text></g>)}
        {xs.map((x, i) => (i % every ? null : <text key={i} x={mid(i)} y={T + H + (bare ? 13 : 18)} textAnchor={skew ? 'end' : 'middle'} transform={skew ? `rotate(-35 ${mid(i)} ${T + H + 14})` : undefined}>{skew && x.length > 16 ? x.slice(0, 15) + '…' : x}</text>))}
        {type === 'line' ? lines() : bars()}<line x1={L} x2={L + W} y1={y(0)} y2={y(0)} className="axis" /></svg>}
      {tip && series[tip.s] && <Tip tip={tip} w={w}><b>{xs[tip.i]}</b><span><i style={{ background: series[tip.s].color }} />{series[tip.s].label ? `${series[tip.s].label}: ` : ''}{show(m, series[tip.s].values[tip.i])}</span></Tip>}
    </div>);
}
// Months without a record stand in the chart too, or a line would jump over them.
function gaps(gs, c, by) {
  if (!['date', 'datetime'].includes(kind(c))) return gs; const dated = gs.filter((g) => g.key); if (dated.length < 2) return gs;
  const have = new Map(dated.map((g) => [g.key, g])); const out = []; let b = bucket(dated[0].from, by); const end = dated[dated.length - 1].key;
  for (let n = 0; n < 130; n++) { out.push(have.get(b.key) || { ...b, order: b.key, rows: [] }); if (b.key === end) return out.concat(gs.filter((g) => !g.key)); b = bucket(addDays(b.to, 1), by); }
  return gs;
}
export function Graph({ schema, action, domain, q, st, mem, drill }) {
  const cfg = action.graph || {}; const all = measures(schema, action);
  const [type, setType] = useKept(mem, 'gType', cfg.type || 'bar'); const [mk, setM] = useKept(mem, 'gM', cfg.measure && cfg.measure !== '#' ? parseRef(cfg.measure).name : '#'); const [stacked, setSt] = useKept(mem, 'gS', cfg.stacked !== false); const [order, setO] = useKept(mem, 'gO', cfg.order || '');
  const refs = (st.groups.length ? st.groups : cfg.groupBy || []).slice(0, 2); const m = all.find((x) => x.key === mk) || all[0]; const data = useRows(schema, action, domain, q, refs, [m]);
  const made = useMemo(() => {
    if (!data.data) return null; const { rows } = data.data; const a = refs[0] && field(schema, refs[0]);
    if (!a) return { groups: [{ key: '', label: 'Total', rows }], series: [{ label: m.label, color: COLORS[0], values: [val(m, rows)] }] };
    let gs = gaps(groupRows(a, rows, parseRef(refs[0]).interval), a, parseRef(refs[0]).interval || 'month'); if (order) gs = gs.slice().sort((x, y) => (order === 'asc' ? 1 : -1) * (val(m, x.rows) - val(m, y.rows))); gs = gs.slice(0, 120);
    if (type === 'pie' && gs.length > 16) { const big = gs.slice().sort((x, y) => val(m, y.rows) - val(m, x.rows)); const top = new Set(big.slice(0, 15)); gs = gs.filter((g) => top.has(g)).concat({ key: 'others', label: `Others (${big.length - 15})`, rows: big.slice(15).flatMap((g) => g.rows) }); }
    const b = refs[1] && type !== 'pie' && field(schema, refs[1]); if (!b) return { groups: gs, series: [{ label: m.label, color: COLORS[0], values: gs.map((g) => val(m, g.rows)) }] };
    const iv = parseRef(refs[1]).interval; return { groups: gs, series: groupRows(b, rows, iv).map((k, i) => ({ label: k.label, color: COLORS[i % COLORS.length], g: k, values: gs.map((g) => val(m, g.rows.filter((r) => groupKey(b, r, iv).some((x) => x.key === k.key)))) })) };
  }, [data.data, m.key, order, type, JSON.stringify(refs)]); // eslint-disable-line
  if (data.error) return <Problem error={data.error} onRetry={data.reload} />;
  const pick = (i, j) => { const g = made.groups[i]; const s = made.series[j]; const rows = s && s.g ? g.rows.filter((r) => s.g.rows.includes(r)) : g.rows; drill(rows, [g.label, s && s.g && s.g.label].filter(Boolean).join(' / ')); };
  const legend = !made ? [] : type === 'pie' ? made.groups.map((g, i) => ({ label: g.label, color: COLORS[i % COLORS.length] })) : made.series;
  const Tool = ({ icon, title, on, act }) => <button type="button" title={title} className={cx('dk-btn second icon', on && 'on')} onClick={act}><Icon name={icon} /></button>;
  return (
    <div className="dk-report">
      <div className="dk-rep-bar"><Measures list={all} on={[m.key]} pick={setM} />
        <span className="dk-pair">{[['bar', 'Bar Chart'], ['line', 'Line Chart'], ['pie', 'Pie Chart']].map(([t, l]) => <Tool key={t} icon={t} title={l} on={t === type} act={() => setType(t)} />)}</span>
        {type === 'bar' && refs.length > 1 && <Tool icon="stacked" title="Stacked" on={stacked} act={() => setSt(!stacked)} />}
        <span className="dk-pair">{[['desc', 'Descending'], ['asc', 'Ascending']].map(([t, l]) => <Tool key={t} icon={t} title={l} on={t === order} act={() => setO(order === t ? '' : t)} />)}</span></div>
      <Limit data={data.data} />
      {!made ? <div className="dk-chart bones">{[50, 80, 35, 95, 60, 72, 40].map((x, i) => <Bone key={i} w="9%" h={`${x}%`} />)}</div> : !data.data.rows.length ? <Empty title="No data yet!" help="Try another filter, or create a record first." /> : (<>
        {legend.length > 1 && <div className="dk-legend">{legend.slice(0, 18).map((s, i) => <span key={i} title={s.label}><i style={{ background: s.color }} />{s.label.length > 26 ? s.label.slice(0, 25) + '…' : s.label}</span>)}{legend.length > 18 && <span className="muted">+{legend.length - 18}</span>}</div>}
        <Chart type={type} xs={made.groups.map((g) => g.label)} series={made.series} stacked={stacked} m={m} onPick={pick} /></>)}
    </div>);
}

// ---------- pivot ----------
const EMPTY = '∅';
function grow(rows, refs, schema, open, path = '', level = 0) { // the tree of open headers
  if (level >= refs.length || !open.has(path || '/')) return []; const c = field(schema, refs[level]); if (!c) return [];
  return groupRows(c, rows, parseRef(refs[level]).interval).map((g) => { const id = `${path}/${g.key || EMPTY}`; return { id, label: g.label, rows: g.rows, level: level + 1, kids: grow(g.rows, refs, schema, open, id, level + 1) }; });
}
const leavesOf = (l) => l.flatMap((n) => (n.kids.length ? leavesOf(n.kids) : [n]));
function allPaths(rows, refs, schema) { const open = new Set(['/']); for (let i = 0; i < refs.length - 1; i++) leavesOf(grow(rows, refs, schema, open)).forEach((n) => open.add(n.id)); return [...open]; }
function Head({ id, label, level, refs, open, flip, free, add }) {
  const can = level < refs.length; const inner = <><Icon name={can && open.includes(id) ? 'minus' : 'plus'} size={11} /> <span>{label}</span></>;
  if (can) return <button type="button" className="dk-ph" onClick={() => flip(id)}>{inner}</button>;
  return free.length ? <Drop className="dk-ph" button={inner}>{free.map((r) => <Item key={r} onClick={() => add(id, r)}>{nameOf(r)}</Item>)}</Drop> : <span className="dk-ph">{label}</span>;
}
export function Pivot({ schema, action, domain, q, st, mem, drill }) {
  const cfg = action.pivot || {}; const all = measures(schema, action); const locked = st.groups.length > 0;
  const [on, setOn] = useKept(mem, 'pM', () => (cfg.measures || ['#']).map((x) => (x === '#' ? '#' : parseRef(x).name))); const [axis, setAxis] = useKept(mem, 'pA', { rows: cfg.rows || [], cols: cfg.cols || [] }); const [open, setOpen] = useKept(mem, 'pO', { rows: ['/'], cols: ['/'] }); const [by, setBy] = useKept(mem, 'pS', null);
  const rowsR = locked ? st.groups : axis.rows; const ms = all.filter((m) => on.includes(m.key)); if (!ms.length) ms.push(all[0]); const data = useRows(schema, action, domain, q, [...rowsR, ...axis.cols], ms);
  const tree = useMemo(() => {
    if (!data.data) return null; const { rows } = data.data; const cols = grow(rows, axis.cols, schema, new Set(open.cols)); const leaves = leavesOf(cols).map((n) => ({ ...n, set: new Set(n.rows) }));
    return { rows, cols, leaves, body: grow(rows, rowsR, schema, new Set(open.rows)) };
  }, [data.data, JSON.stringify([rowsR, axis.cols, open])]); // eslint-disable-line
  if (data.error) return <Problem error={data.error} onRetry={data.reload} />;
  const side = (s, refs) => ({
    refs, open: open[s], flip: (id) => setOpen({ ...open, [s]: open[s].includes(id) ? open[s].filter((x) => x !== id && (id === '/' ? false : !x.startsWith(id + '/'))) : open[s].concat(id) }),
    free: s === 'rows' && locked ? [] : groupable(schema, action, st).filter((r) => ![...rowsR, ...axis.cols].some((x) => parseRef(x).name === parseRef(r).name)),
    add: (id, r) => { setAxis({ ...axis, [s]: axis[s].concat(r) }); setOpen({ ...open, [s]: open[s].concat(id) }); },
  });
  const R = side('rows', rowsR); const C = side('cols', axis.cols);
  const cells = (rows, label) => tree.leaves.map((n) => [rows.filter((r) => n.set.has(r)), n.id, '']).concat([[rows, 'total', tree.leaves.length ? 'total' : '']]).flatMap(([l, key, cl]) => ms.map((m) => <td key={key + m.key} className={cl} onClick={l.length ? () => drill(l, label) : undefined}>{l.length ? show(m, val(m, l)) : ''}</td>));
  const sorted = (l) => { if (!by) return l; const m = ms.find((x) => x.key === by.m) || ms[0]; const n = tree.leaves.find((x) => x.id === by.c); const v = (g) => val(m, n ? g.rows.filter((r) => n.set.has(r)) : g.rows); return l.slice().sort((a, b) => (by.desc ? v(b) - v(a) : v(a) - v(b))); };
  const body = (l) => sorted(l).flatMap((g) => [<tr key={g.id}><th style={{ paddingLeft: 8 + g.level * 18 }}><Head {...R} id={g.id} label={g.label} level={g.level} /></th>{cells(g.rows, g.label)}</tr>, ...body(g.kids)]);
  const M = ms.length; const depth = tree && tree.cols.length ? (tree.cols.some((c) => c.kids.length) ? 2 : 1) : 0; const span = (n) => (n.kids.length ? leavesOf(n.kids).length : 1) * M;
  const order = (c, m) => setBy(by && by.c === c && by.m === m ? { c, m, desc: !by.desc } : { c, m, desc: true });
  return (
    <div className="dk-report">
      <div className="dk-rep-bar"><Measures many list={all} on={ms.map((m) => m.key)} pick={(k) => setOn(on.includes(k) ? (on.length > 1 ? on.filter((x) => x !== k) : on) : on.concat(k))} />
        <span className="dk-pair"><button type="button" className="dk-btn second icon" title="Flip axis" disabled={locked} onClick={() => { setAxis({ rows: axis.cols, cols: axis.rows }); setOpen({ rows: open.cols, cols: open.rows }); }}><Icon name="swap" /></button><button type="button" className="dk-btn second icon" title="Expand all" disabled={!tree} onClick={() => setOpen({ rows: allPaths(tree.rows, rowsR, schema), cols: allPaths(tree.rows, axis.cols, schema) })}><Icon name="layers" /></button></span></div>
      <Limit data={data.data} />
      {!tree ? <div className="dk-listbox bones">{Array.from({ length: 8 }, (_, i) => <div key={i}><Bone w="24%" /><Bone w="12%" /><Bone w="12%" /><Bone w="12%" /></div>)}</div> : !tree.rows.length ? <Empty title="No data yet!" help="Try another filter, or create a record first." /> : (
        <div className="dk-pivotbox"><table className="dk-pivot">
          <thead><tr><th rowSpan={depth + 2} /><th colSpan={Math.max(1, tree.leaves.length) * M} className="c"><Head {...C} id="/" label="Total" level={0} /></th>{tree.leaves.length > 0 && <th rowSpan={depth + 1} colSpan={M} />}</tr>
            {depth > 0 && <tr>{tree.cols.map((c) => <th key={c.id} colSpan={span(c)} rowSpan={c.kids.length ? 1 : depth} className="c"><Head {...C} id={c.id} label={c.label} level={1} /></th>)}</tr>}
            {depth > 1 && <tr>{tree.cols.flatMap((c) => c.kids).map((k) => <th key={k.id} colSpan={M} className="c"><Head {...C} id={k.id} label={k.label} level={2} /></th>)}</tr>}
            <tr className="m">{tree.leaves.concat({ id: 'total' }).flatMap((n) => ms.map((m) => { const is = by && by.c === n.id && by.m === m.key; return <th key={n.id + m.key} className={cx('sortable', is && 'sorted')} onClick={() => order(n.id, m.key)}>{m.label}{is && <Icon name={by.desc ? 'down' : 'up'} size={11} />}</th>; }))}</tr></thead>
          <tbody><tr className="all"><th><Head {...R} id="/" label="Total" level={0} /></th>{cells(tree.rows, 'Total')}</tr>{body(tree.body)}</tbody></table></div>)}
    </div>);
}
