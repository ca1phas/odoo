// Planned activities, the record's own log and its discussion, in Odoo's order.
import React, { useMemo, useState } from 'react';
import Icon from './Icon.js';
import { Avatar, Bone, cx } from './kit.js';
import { ActivityRow, schedule } from './Activities.js';
import { parentWin, ws } from '../hap/api.js';
import { activitiesOf, ACT_LINK, useLoad } from '../hap/rows.js';
import { ago, time, datetime, date, has, kind, people, strip, text, today, addDays } from '../hap/format.js';

const dayName = (d) => (d === today() ? 'Today' : d === addDays(today(), -1) ? 'Yesterday' : date(d));
function said(c, raw, value) { // one side of a change, readable
  let t = has(raw) ? raw : value; if (!has(t)) return ''; t = String(t);
  if (/^\s*[[{]/.test(t)) {
    try {
      const j = JSON.parse(t); const rows = Array.isArray(j) ? j : (typeof j.rows === 'string' ? JSON.parse(j.rows) : j.rows) || [];
      return rows.map((x) => (x && typeof x === 'object' ? x.name || x.fullname || x.departmentName || x.originalFilename || '' : (((c && c.options) || []).find((o) => o.key === x) || {}).value || '')).filter(Boolean).join(', ');
    } catch (e) { return ''; }
  }
  if (c && ['num', 'money', 'date', 'datetime', 'bool'].includes(kind(c)) && !/[a-z]{2}/i.test(t)) return text(c, t);
  return strip(t);
}
function entries(schema, logs) {
  const out = [];
  (logs || []).forEach((l) => (l.child && l.child.length ? l.child : [l]).forEach((x) => {
    const o = x.operatContent || {}; const who = x.opeartorInfo || l.opeartorInfo || {}; const flow = who.accountId === 'user-workflow'; if (!o.createTime) return;
    const base = { id: `${o.uniqueId || ''}-${out.length}`, at: o.createTime, who: { id: who.accountId, name: strip(who.fullname) || 'Workflow', avatar: flow ? '' : who.avatar }, flow };
    if (o.type === 1) { out.push({ ...base, made: true, items: [] }); return; }
    const items = (o.logData || []).map((d) => ({ d, c: schema.byId[d.id] }))
      .filter(({ c }) => c && c.fp[0] !== '0' && c.cp[0] !== '0' && !/obsolete|\(Service\)/.test(c.name) && !['other', 'query'].includes(kind(c)))
      .map(({ d, c }) => ({ name: c.name.trim(), from: said(c, d.oldText, d.oldValue), to: said(c, d.newText, d.newValue) })).filter((d) => d.from !== d.to && !(!d.from && /^(RM\s)?0(\.0+)?%?$/.test(d.to)));
    if (items.length) out.push({ ...base, items });
  }));
  return out;
}
// The discussion is read through the page around this one; where that is closed, the log stands alone.
async function discussion(wsId, rowId) {
  const p = parentWin(); if (!p || typeof p.mdyAPI !== 'function') return [];
  try {
    const r = await p.mdyAPI('Discussion', 'GetDiscussions', { pageIndex: 1, pageSize: 30, sourceId: `${wsId}|${rowId}`, sourceType: 8, focusType: 0, containAttachment: false }, { silent: true });
    return ((r && r.data) || []).map((m) => { const a = m.createAccount || {}; return { id: m.discussionId, at: m.createTime, who: { id: a.accountId, name: strip(a.fullname), avatar: a.avatar }, note: strip(m.message) }; }).filter((m) => m.note);
  } catch (e) { return []; }
}
export default function Chatter({ schema, row, title, onEdit }) {
  const [all, setAll] = useState(20); const [open, setOpen] = useState(true); const id = row.rowid;
  const log = useLoad(async () => { const r = await ws('getWorksheetOperationLogs', { worksheetId: schema.id, rowId: id, pageIndex: 1, pageSize: 60, objectType: 2 }); return (r && r.logs) || []; }, [schema.id, id, row.utime]);
  const talk = useLoad(() => discussion(schema.id, id), [schema.id, id]); const acts = useLoad(() => activitiesOf(schema.key, id), [schema.key, id], { on: !!ACT_LINK[schema.key] });
  const list = useMemo(() => {
    const l = entries(schema, log.data).concat(talk.data || []); const maker = people(row._creator ? [row._creator] : [])[0];
    if (log.data && !l.some((x) => x.made) && row.ctime) l.push({ id: 'made', at: row.ctime, made: true, items: [], who: maker || { name: 'Workflow' } });
    return l.sort((a, b) => (String(a.at) < String(b.at) ? 1 : -1));
  }, [log.data, talk.data, schema, row.ctime]); // eslint-disable-line
  const shown = list.slice(0, all); const noun = (schema.entity || schema.name.replace(/s$/, '')).replace(/^new\s+/i, '');
  return (
    <aside className="dk-chatter">
      <div className="dk-chat-top"><button type="button" className="dk-btn second" onClick={onEdit} title="Opens the app's own window, where notes are written">Log note</button>{ACT_LINK[schema.key] && <button type="button" className="dk-btn second" onClick={() => schedule(schema.key, id, title)}>Activity</button>}<span className="grow" />{(talk.data || []).length > 0 && <span className="muted"><Icon name="message" size={14} /> {talk.data.length}</span>}</div>
      {(acts.data || []).length > 0 && <section><button type="button" className="dk-chat-sep" onClick={() => setOpen(!open)}><span><Icon name={open ? 'caret' : 'caretRight'} size={11} /> Planned Activities{!open && <em>{acts.data.length}</em>}</span></button>{open && acts.data.map((a) => <ActivityRow key={a.id} a={a} />)}</section>}
      {log.first ? <div className="dk-chat-b">{[1, 2, 3].map((i) => <div key={i}><Bone w="34px" h={34} /><span><Bone w="40%" /><Bone w="70%" /></span></div>)}</div> : shown.map((m, i) => {
        const d = String(m.at).slice(0, 10); const sep = i === 0 || d !== String(shown[i - 1].at).slice(0, 10);
        return (
          <React.Fragment key={m.id}>{sep && <div className="dk-chat-sep"><span>{dayName(d)}</span></div>}
            <article className={cx('dk-msg', m.note && 'talk')}>{m.flow ? <span className="dk-av flow" title="Workflow"><Icon name="gear" size={17} /></span> : <Avatar person={m.who} size={34} />}
              <div><header><b>{m.who.name}</b> <time title={datetime(m.at)}>{d === today() ? ago(m.at) : time(String(m.at).slice(10))}</time></header>
                {m.made && <p>{noun} created</p>}{m.note && <p className="dk-note">{m.note}</p>}
                {m.items && m.items.length > 0 && <ul>{m.items.slice(0, 8).map((x, n) => <li key={n}><span className="was">{x.from || 'None'}</span><Icon name="fwd" size={12} className="muted" /><b>{x.to || 'None'}</b> <i>({x.name})</i></li>)}{m.items.length > 8 && <li className="muted">and {m.items.length - 8} more changes</li>}</ul>}</div>
            </article></React.Fragment>);
      })}
      {list.length > all && <button type="button" className="dk-link center" onClick={() => setAll(all + 30)}>Load more</button>}{log.error && <p className="muted">The log could not be read.</p>}
    </aside>);
}
