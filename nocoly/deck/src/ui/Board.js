// Overview cards: one card per record (a team, an operation type, a journal …) with counts, a main button and a small chart.
import React, { useMemo } from 'react';
import Icon from './Icon.js';
import Cell from './Cell.js';
import { Chart, COLORS } from './Report.js';
import { Avatar, Bone, Drop, Item, cx, useDeck } from './kit.js';
import { column, getAction, actionFor, refsIn } from '../engine/actions.js';
import { matches } from '../hap/filter.js';
import { groupRows, searchAll, sumOf, useLoad } from '../hap/rows.js';
import { getSchema, field } from '../hap/schema.js';
import { addDays, addMonths, bucket, has, money, people, short, text, today } from '../hap/format.js';
import { me, openRecordWindow } from '../hap/api.js';

function lastPeriods(by, n = 6) { const t = today(); return Array.from({ length: n }, (_, i) => bucket(by === 'week' ? addDays(t, -7 * (n - 1 - i)) : by === 'day' ? addDays(t, i - n + 1) : addMonths(t.slice(0, 8) + '01', i - n + 1), by)); }
export default function Board({ schema, action, rows, loading, module }) {
  const { openAction, openRecord } = useDeck(); const cfg = action.cards || {}; const counts = cfg.counts || []; const { chart } = cfg;
  // one request per worksheet behind the cards, whatever the number of cards and counts
  const got = useLoad(async () => {
    const wanted = {}; [...counts, chart].filter(Boolean).forEach((c) => { const k = `${c.ws}|${c.by}`; wanted[k] = wanted[k] || { ws: c.ws, by: c.by, fields: new Set([c.by]) }; [c.sum, c.date, c.measure, ...refsIn(c.domain)].forEach((f) => f && f !== '#' && wanted[k].fields.add(f)); });
    const rowsOf = {}; await Promise.all(Object.entries(wanted).map(async ([k, x]) => { try { const s = await getSchema(x.ws); rowsOf[k] = { s, rows: (await searchAll({ ws: x.ws, domain: [[x.by, 'set']], fields: [...x.fields] })).rows }; } catch (e) { rowsOf[k] = null; } })); // no right on that worksheet: only its counts stay away
    const part = (c) => { const x = rowsOf[`${c.ws}|${c.by}`]; const by = x && field(x.s, c.by); return by && { s: x.s, by, rows: x.rows.filter((r) => matches(x.s, r, c.domain, me.id)) }; };
    return { counts: counts.map((c) => { const p = part(c); const sum = p && c.sum && field(p.s, c.sum); return p && Object.fromEntries(groupRows(p.by, p.rows).map((g) => [g.key, { n: g.rows.length, sum: sum ? sumOf(sum, g.rows) : null }])); }), chart: chart ? part(chart) : null };
  }, [action.module, action.key]);
  const charts = useMemo(() => {
    const data = got.data && got.data.chart; if (!data) return null; const { s, rows: all, by } = data; const d = field(s, chart.date); const m = chart.measure && chart.measure !== '#' ? field(s, chart.measure) : null; const span = lastPeriods(chart.interval || 'month', chart.periods || 6);
    return Object.fromEntries(groupRows(by, all).map((g) => { const bs = Object.fromEntries(groupRows(d, g.rows, chart.interval || 'month').map((x) => [x.key, x.rows])); return [g.key, { xs: span.map((x) => (chart.interval === 'week' ? x.label.split(' ')[0] : x.label.slice(0, 3))), values: span.map((x) => (m ? sumOf(m, bs[x.key] || []) : (bs[x.key] || []).length)), m: m ? { key: m.name, c: m, money: true } : { key: '#' } }]; }));
  }, [got.data, chart]);
  const go = (c, r, title) => { const target = (c.to && getAction(c.to, module)) || actionFor(c.ws, module); openAction(target, { title: c.title || c.label || title, only: !c.keep, domain: [[c.by, '=', r.rowid], ...(c.domain || [])], values: { [c.by]: JSON.stringify([{ sid: r.rowid, name: title }]) } }); };
  const titleC = field(schema, cfg.title || schema.titleField.id);
  return (
    <div className={cx('dk-board', loading && 'busy')}>{rows.map((r) => {
      const title = text(titleC, r[titleC.id]) || 'Unnamed'; const sub = (cfg.lines || []).map((l) => column(schema, l, action)).filter((c) => c && c.c && has(r[c.c.id]) && (!c.if || matches(schema, r, c.if, me.id))); const who = cfg.avatar && people(r[(field(schema, cfg.avatar) || {}).id])[0]; const ch = charts && charts[r.rowid];
      return (
        <article key={r.rowid} className="dk-bcard"><header><button type="button" className="dk-link title" onClick={() => (cfg.button ? go(cfg.button, r, title) : openRecord(schema.id, r.rowid, title))}>{title}</button>{who && <Avatar person={who} size={24} />}
          <Drop align="end" className="dk-btn ghost icon" title="More" button={<Icon name="dots" size={15} />}>{counts.map((c) => <Item key={c.label} onClick={() => go(c, r, title)}>{c.label}</Item>)}<Item icon="gear" onClick={() => openRecord(schema.id, r.rowid, title)}>Configuration</Item><Item icon={r.allowedit === false ? 'file' : 'edit'} onClick={() => openRecordWindow(schema, r.rowid)}>{r.allowedit === false ? 'Open' : 'Edit'}</Item></Drop></header>
          {sub.length > 0 && <div className="dk-bsub">{sub.map((c) => <span key={c.key}>{c.showLabel && `${c.label}: `}<Cell col={c} row={r} schema={schema} action={action} /></span>)}</div>}
          <div className="dk-bmain">{cfg.button && <button type="button" className="dk-btn primary" onClick={() => go(cfg.button, r, title)}>{(() => { const i = counts.findIndex((c) => c.main); const n = i >= 0 && got.data && got.data.counts[i] && (got.data.counts[i][r.rowid] || {}).n; return `${n ? n + ' ' : ''}${cfg.button.label}`; })()}</button>}
            <div className="dk-bcounts">{counts.map((c, i) => { if (c.main && cfg.button) return null; if (!got.data) return <Bone key={c.label} w="80%" />; const v = got.data.counts[i]; if (!v) return null; const x = v[r.rowid] || { n: 0, sum: 0 }; return <button type="button" key={c.label} className={cx(c.tone && x.n && c.tone, !x.n && 'zero')} onClick={() => go(c, r, title)}><span>{x.n} {c.label}</span>{c.sum && <b title={money(x.sum || 0)}>RM&nbsp;{short(x.sum || 0)}</b>}</button>; })}</div></div>
          {chart && <div className="dk-bchart">{chart.label && <small>{chart.label}</small>}{ch ? <Chart bare height={86} type={chart.type || 'bar'} xs={ch.xs} m={ch.m} series={[{ label: '', color: COLORS[4], values: ch.values }]} /> : !got.data ? <Bone h={60} /> : <Chart bare height={86} type="bar" xs={lastPeriods(chart.interval || 'month', chart.periods || 6).map((x) => (chart.interval === 'week' ? x.label.split(' ')[0] : x.label.slice(0, 3)))} m={{ key: '#' }} series={[{ label: '', color: COLORS[4], values: Array(chart.periods || 6).fill(0) }]} />}</div>}
        </article>);
    })}</div>);
}
