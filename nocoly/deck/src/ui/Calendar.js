// Month, week and day of an action's records.
import React, { useEffect, useMemo, useRef } from 'react';
import Icon from './Icon.js';
import Cell from './Cell.js';
import { Drop, Item, cx, useWidth, Problem, Spin } from './kit.js';
import { column, fieldsOf } from '../engine/actions.js';
import { useKept } from '../engine/search.js';
import { placeOf, searchAll, useLoad } from '../hap/rows.js';
import { field, mayWrite } from '../hap/schema.js';
import { WEEKDAYS, addDays, addMonths, bucket, clock, date, datetime, has, isOn, kind, people, choices, links, text, today, weekNo, weekday } from '../hap/format.js';

export const COLORS = ['#4ea7f2', '#ea6175', '#43c5b1', '#f4a261', '#8481dd', '#e0a800', '#3f8f5f', '#c56bb0', '#5b7db1', '#a0764a'];
const colorOf = (c, key) => { const n = c && key ? placeOf(c, key) : -1; return COLORS[(n >= 0 ? n : [...String(key || '')].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7)) % COLORS.length]; }; // by its place in the list; people and what has no order by their id
const mins = (v) => { const m = String(v || '').match(/ (\d{2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const pad = (n) => String(n).padStart(2, '0');
const brief = (m) => clock(` ${pad(Math.floor(m / 60))}:${pad(m % 60)}`).replace(':00', '').replace(' ', '').toLowerCase();
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const HOUR = 44;
export function monthGrid(iso) { const first = bucket(iso, 'month').from; const start = addDays(first, -weekday(first)); return Array.from({ length: 42 }, (_, i) => addDays(start, i)); }
// Events that overlap stand side by side.
function lanes(list) {
  const ends = [];
  return list.map((e) => { const s = e.a; const f = Math.max(e.b === null ? s + 60 : e.b, s + 25); let i = ends.findIndex((x) => x <= s); if (i < 0) { i = ends.length; ends.push(f); } else ends[i] = f; return { e, i, s, f }; }).map((x) => ({ ...x, n: ends.length }));
}

export default function Calendar({ schema, action, domain, q, mem, onOpen, onNew }) {
  const cfg = action.calendar || {}; const w = useWidth(); const phone = w < 768;
  const [scale, setScale] = useKept(mem, 'scale', cfg.mode || 'month'); const [at, setAt] = useKept(mem, 'date', today); const [off, setOff] = useKept(mem, 'calOff', []);
  const start = field(schema, cfg.start); const stop = cfg.stop && field(schema, cfg.stop); const titleC = field(schema, cfg.title || schema.titleField.id) || schema.titleField; const colorC = cfg.color && field(schema, cfg.color); const allDay = cfg.allDay && field(schema, cfg.allDay); const timed = kind(start) === 'datetime';
  const days = useMemo(() => (scale === 'month' ? monthGrid(at) : scale === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(addDays(at, -weekday(at)), i)) : [at]), [scale, at]);
  const from = days[0]; const to = days[days.length - 1];
  const range = !start ? [] : stop ? [[start.id, '<=', to], { or: [[stop.id, '>=', from], { and: [[stop.id, 'not set'], [start.id, '>=', from]] }] }] : [[start.id, 'between', [from, to]]];
  const data = useLoad(() => searchAll({ ws: schema.id, domain: [...domain, ...range], q, groups: cfg.color && [cfg.color], fields: fieldsOf(schema, action, [cfg.start, cfg.stop, cfg.title, cfg.color, cfg.allDay, ...(cfg.lines || [])].filter(Boolean)) }), [schema.id, domain, q, from, to], { on: !!start });
  const events = useMemo(() => {
    const whose = (r) => { if (!colorC) return { key: '', label: '' }; const v = r[colorC.id]; const k = kind(colorC); const o = k === 'opt' && choices(colorC, v)[0]; const x = k === 'user' ? people(v)[0] : o ? { id: o.key, name: o.value } : links(v)[0]; return { key: (x && x.id) || '', label: (x && x.name) || 'None' }; };
    return ((data.data && data.data.rows) || []).filter((r) => has(r[start.id])).map((r) => {
      const g = whose(r); const a = String(r[start.id]); const b = stop && has(r[stop.id]) ? String(r[stop.id]) : ''; const full = !timed || (allDay && isOn(r[allDay.id])); const day = a.slice(0, 10); const end = b && b.slice(0, 10) > day ? b.slice(0, 10) : day;
      return { r, id: r.rowid, day, end, a: full ? null : mins(a), b: full || !b || end !== day ? null : mins(b), g, color: colorOf(colorC, g.key), title: text(titleC, r[titleC.id]) || 'Unnamed' };
    });
  }, [data.data, schema]); // eslint-disable-line
  const groups = [...new Map(events.map((e) => [e.g.key, e])).values()].sort((x, y) => x.g.label.localeCompare(y.g.label)); const seen = events.filter((e) => !off.includes(e.g.key));
  const on = (d) => seen.filter((e) => e.day <= d && e.end >= d).sort((x, y) => (x.a === null ? -1 : x.a) - (y.a === null ? -1 : y.a));
  const go = (n) => setAt(scale === 'month' ? addMonths(at, n) : addDays(at, n * (scale === 'week' ? 7 : 1)));
  const label = scale === 'month' ? bucket(at, 'month').label : scale === 'day' ? `${WEEKDAYS[weekday(at)]}, ${date(at)}` : `${date(from)} – ${date(to)}, week ${weekNo(days[3]).w}`;
  const at0 = (c, d, h) => (kind(c) === 'datetime' ? `${d} ${pad(Math.min(h, 23))}:00:00` : d); const add = (d, h = 9) => onNew && onNew({ [start.id]: at0(start, d, h), ...(mayWrite(stop) ? { [stop.id]: at0(stop, d, h + 1) } : {}) }); const blank = (fn) => (e) => { if (e.target === e.currentTarget) fn(e); };
  const lines = (cfg.lines || []).map((l) => column(schema, l, action)).filter((c) => c && c.c); const area = useRef(null); const day = (d) => { setAt(d); setScale('day'); };
  useEffect(() => { if (area.current) area.current.scrollTop = 7 * HOUR - 10; }, [scale]);
  if (!start) return <Problem error={{ message: 'This page has no date field to show.' }} />;
  if (data.error) return <Problem error={data.error} onRetry={data.reload} />;
  const pill = (e, small) => (
    <Drop key={e.id} className={cx('dk-ev', small && 'small', e.a !== null && small && 'dot')} title={e.title} menuClass="dk-evcard" button={<span style={{ '--c': e.color }}>{e.a !== null && <time>{brief(e.a)}</time>}{e.title}</span>}>
      <header style={{ '--c': e.color }}><b>{e.title}</b></header>
      <dl><dt>{start.name.trim()}</dt><dd>{e.a === null ? date(e.r[start.id]) : datetime(e.r[start.id])}{e.end !== e.day ? ` – ${date(e.end)}` : ''}</dd>{lines.filter((c) => has(e.r[c.c.id])).map((c) => <React.Fragment key={c.key}><dt>{c.label}</dt><dd><Cell col={c} row={e.r} schema={schema} action={action} /></dd></React.Fragment>)}</dl>
      <footer><button type="button" className="dk-btn primary small" data-close="" onClick={() => onOpen(e.r, seen.map((x) => x.r))}>Open</button></footer>
    </Drop>);
  const month = () => (
    <div className="dk-month"><div className="dk-wd">{WEEKDAYS.map((d) => <span key={d}>{phone ? d[0] : d.slice(0, 3)}</span>)}</div>
      <div className="dk-days">{days.map((d) => {
        const l = on(d); const n = phone ? 3 : 4;
        return <div key={d} className={cx('dk-day', d.slice(0, 7) !== at.slice(0, 7) && 'out', d === today() && 'now')} onClick={blank(() => add(d))}><button type="button" className="dk-dayno" onClick={() => day(d)}>{Number(d.slice(8))}</button>{l.slice(0, l.length > n ? n - 1 : n).map((e) => pill(e, true))}{l.length > n && <button type="button" className="dk-link more" onClick={() => day(d)}>+{l.length - n + 1} more</button>}</div>;
      })}</div></div>);
  const week = () => (
    <div className="dk-week" style={{ '--n': days.length }}>
      <div className="dk-week-h"><span />{days.map((d) => <button type="button" key={d} className={cx(d === today() && 'now')} onClick={() => day(d)}><small>{WEEKDAYS[weekday(d)].slice(0, 3)}</small><b>{Number(d.slice(8))}</b></button>)}</div>
      <div className="dk-week-all"><span>all-day</span>{days.map((d) => <div key={d} onClick={blank(() => add(d))}>{on(d).filter((e) => e.a === null || e.end !== e.day).map((e) => pill(e, true))}</div>)}</div>
      {timed && <div className="dk-week-b" ref={area}><div className="dk-hours">{Array.from({ length: 24 }, (_, h) => <span key={h}>{h ? `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}` : ''}</span>)}</div>
        {days.map((d) => <div key={d} className={cx('dk-lane', d === today() && 'now')} onClick={blank((e) => add(d, Math.floor(e.nativeEvent.offsetY / HOUR)))}>{lanes(on(d).filter((e) => e.a !== null && e.end === e.day)).map(({ e, i, n, s, f }) => <div key={e.id} className="dk-slot" style={{ top: (s / 60) * HOUR, height: Math.max(20, ((f - s) / 60) * HOUR - 2), left: `${(i / n) * 100}%`, width: `${100 / n}%` }}>{pill(e)}</div>)}</div>)}</div>}
    </div>);
  return (
    <div className="dk-cal">
      <div className="dk-cal-bar"><button type="button" className="dk-btn second" onClick={() => setAt(today())}>Today</button><span className="dk-pair"><button type="button" className="dk-btn second icon" title="Previous" onClick={() => go(-1)}><Icon name="left" size={14} /></button><button type="button" className="dk-btn second icon" title="Next" onClick={() => go(1)}><Icon name="right" size={14} /></button></span><h3>{label}</h3>{data.loading && <Spin size={15} />}<span className="grow" />
        <Drop className="dk-btn second" align="end" button={<>{cap(scale)} <Icon name="caret" size={11} /></>}>{['day', 'week', 'month'].map((s) => <Item key={s} on={s === scale} onClick={() => setScale(s)}>{cap(s)}</Item>)}</Drop></div>
      <div className="dk-cal-main">{scale === 'month' ? month() : week()}
        {w >= 1000 && <aside className="dk-cal-side">
          <div className="dk-mini"><header>{bucket(at, 'month').label}</header><div>{WEEKDAYS.map((d) => <em key={d}>{d[0]}</em>)}{monthGrid(at).map((d) => <button type="button" key={d} className={cx(d.slice(0, 7) !== at.slice(0, 7) && 'out', d === today() && 'now', d === at && 'on')} onClick={() => setAt(d)}>{Number(d.slice(8))}</button>)}</div></div>
          {colorC && groups.length > 0 && <div className="dk-cal-who"><h6>{colorC.name.trim()}</h6>{groups.map((e) => <label key={e.g.key}><input type="checkbox" checked={!off.includes(e.g.key)} onChange={() => setOff(off.includes(e.g.key) ? off.filter((x) => x !== e.g.key) : off.concat(e.g.key))} style={{ accentColor: e.color }} />{e.g.label}</label>)}</div>}</aside>}
      </div>
    </div>);
}
