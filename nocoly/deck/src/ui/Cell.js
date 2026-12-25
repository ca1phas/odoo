// One value, the way Odoo shows its kind.
import React from 'react';
import Icon from './Icon.js';
import { Avatar, Badge, Tag, Stars, cx, softColor } from './kit.js';
import { kind, text, choices, links, linkCount, people, files, isOn, num, has, remaining, date, unwrap, strip, short, money, starsOf } from '../hap/format.js';
import { field, mayWrite } from '../hap/schema.js';
import { matches } from '../hap/filter.js';
import { me } from '../hap/api.js';
import { MONEY_HOME } from '../engine/actions.js';

// The currency of an amount: the document's own field, or ringgit. Fields named "(MYR)" are always ringgit.
export function symbolOf(schema, action, row, c) {
  if (!action || !action.currency || /\(MYR\)/i.test(c.name)) return MONEY_HOME;
  const f = field(schema, action.currency); return (f && text(f, row[f.id])) || MONEY_HOME;
}
export default function Cell({ col, row, schema, action, list, onStar }) {
  const { c } = col; if (!c) return null;
  const v = unwrap(c, row[c.id]); const k = col.kind || kind(c); const w = col.widget;
  if (k === 'bool') return <span className={cx('dk-check', isOn(v) && 'on')}>{isOn(v) && <Icon name="check" size={11} />}</span>;
  if (k === 'star' || w === 'stars') { const s = starsOf(c, v); return <Stars value={s.value} max={s.max || 3} onChange={onStar && mayWrite(c) ? (n) => onStar(c, n) : undefined} />; }
  if (k === 'rels') { const l = links(v); if (l.length && w !== 'count') return <span className="dk-tags">{l.slice(0, 6).map((x) => <Tag key={x.id}>{x.name}</Tag>)}{l.length > 6 && <span className="muted">+{l.length - 6}</span>}</span>; const n = linkCount(row['rq' + c.id] !== undefined ? row['rq' + c.id] : v); return n ? <span>{n}</span> : null; }
  if (!has(v)) return null;
  if (k === 'opt') {
    const o = choices(c, v)[0]; if (!o) return null;
    if (col.badge) return <Badge tone={col.badge[o.value] || 'muted'}>{o.value}</Badge>;
    return w === 'badge' || (w !== 'text' && /(status|state)$/i.test(c.name)) ? <Badge color={o.color}>{o.value}</Badge> : <span>{o.value}</span>;
  }
  if (k === 'opts') return <span className="dk-tags">{choices(c, v).map((o) => <Tag key={o.key} color={/^#/.test(o.color) ? undefined : undefined}>{o.value}</Tag>)}</span>;
  if (k === 'user') return <span className="dk-people">{people(v).slice(0, 4).map((p, i, a) => <span key={p.id || i} className="dk-person"><Avatar person={p} size={list ? 22 : 24} />{a.length === 1 && <span>{p.name}</span>}</span>)}</span>;
  if (k === 'date' || k === 'datetime') {
    if (w === 'remaining' && !(col.plain && matches(schema, row, col.plain, me.id))) { const r = remaining(v); return r && <span className={cx('dk-when', r.tone)} title={r.text}>{text(c, v)}</span>; }
    if (w === 'date' || w === 'remaining') return <span>{date(v)}</span>;
    return <span>{text(c, v)}</span>;
  }
  if (k === 'file') { const f = files(v); return f.length ? <span className="dk-files">{f.slice(0, 3).map((x, i) => (x.thumb ? <img key={i} src={x.thumb} alt={x.name} /> : <span key={i} className="muted">{x.name}</span>))}</span> : null; }
  if (w === 'percent') return <span>{Math.round(num(v))}%</span>;
  if (w === 'progress') { const n = Math.max(0, Math.min(100, num(v) * (c.percent ? 100 : 1))); return <span className="dk-prog" title={`${Math.round(n)}%`}><i style={{ width: n + '%' }} /><em>{Math.round(n)}%</em></span>; }
  if (col.money) return <span className="dk-money">{w === 'short' ? short(v) : money(v, symbolOf(schema, action, row, c))}</span>;
  if (k === 'num') return <span>{text(c, v, { money: false })}</span>;
  if (k === 'rich') return <span>{strip(v).slice(0, 200)}</span>;
  if (w === 'tag') return <Tag color={softColor(text(c, v))}>{text(c, v)}</Tag>;
  return <span>{text(c, v)}</span>;
}
