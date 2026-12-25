// Planned activities of a record: the clock on cards and lists, and the actions, all through the app's own buttons.
import React, { useState } from 'react';
import Icon from './Icon.js';
import { Avatar, Drop, Spin, cx, useDeck } from './kit.js';
import { people, remaining } from '../hap/format.js';
import { ACT, ACT_LINK, worst } from '../hap/rows.js';
import { getSchema, field } from '../hap/schema.js';
import { openNewWindow, openRecordWindow, changed, sleep } from '../hap/api.js';
import { buttonsOf, run } from '../hap/buttons.js';

export const ICON = { overdue: 'late', today: 'today', planned: 'planned' };
const typeIcon = (t) => (/call/i.test(t) ? 'phone' : /mail/i.test(t) ? 'mail' : /meet/i.test(t) ? 'users' : /upload|document/i.test(t) ? 'clip' : /order|quot/i.test(t) ? 'file' : 'check');
export async function schedule(wsKey, rowId, title) {
  const s = await getSchema(ACT.ws); const link = field(s, ACT_LINK[wsKey]);
  openNewWindow(s, link ? { [link.id]: JSON.stringify([{ sid: rowId, name: title }]) } : undefined);
}
export async function markDone(id, notify) {
  const s = await getSchema(ACT.ws); const b = (await buttonsOf(s, id)).find((x) => x.name === ACT.done);
  if (!b) { notify('This activity cannot be marked as done now.', 'warning'); return; }
  await run(b, s, id); notify('Activity marked as done', 'success'); await sleep(2500); changed(s.id); await sleep(5000); changed(s.id);
}
export const editActivity = async (id) => { const s = await getSchema(ACT.ws); openRecordWindow(s, id); };
export function ActivityRow({ a, compact }) {
  const { notify } = useDeck(); const [busy, set] = useState(false); const r = remaining(a.due); const who = people(a.user)[0];
  const done = async (e) => { e.stopPropagation(); set(true); try { await markDone(a.id, notify); } catch (x) { notify(x.message, 'danger'); } set(false); };
  return (
    <div className={cx('dk-act', compact && 'compact', a.state)}>
      <span className="dk-act-i">{who ? <Avatar person={who} size={compact ? 24 : 36} /> : null}<i><Icon name={typeIcon(a.type)} size={compact ? 9 : 11} /></i></span>
      <div className="dk-act-b"><div><b className={cx('dk-when', r && r.tone)}>{r ? `${r.text}:` : ''}</b> <strong>{a.summary || a.type}</strong>{who && !compact && <span className="muted"> for {who.name}</span>}</div>
        {a.note && <div className="muted dk-act-n">{a.note}</div>}
        <div className="dk-act-a"><button type="button" className="dk-link" onClick={done} disabled={busy}>{busy ? <Spin size={12} /> : <Icon name="check" size={12} />} Mark Done</button><button type="button" className="dk-link" onClick={(e) => { e.stopPropagation(); editActivity(a.id); }}><Icon name="edit" size={12} /> Edit</button></div></div>
    </div>);
}
export function ActivityMark({ acts, schema, rowId, title = '', withText }) {
  const st = worst(acts); if (!ACT_LINK[schema.key]) return null; const first = acts && acts[0];
  return (
    <Drop className={cx('dk-clock', st)} align="start" menuClass="dk-actmenu" title={st ? { overdue: 'Late', today: 'Today', planned: 'Planned' }[st] : 'Schedule an activity'} button={<><Icon name="clock" size={15} />{withText && first && <span>{first.summary || first.type}</span>}</>}>
      {(close) => (<>
        {(acts || []).length > 0 ? ['overdue', 'today', 'planned'].map((k) => { const l = acts.filter((a) => a.state === k); return l.length ? <div key={k}><h6 className={'s-' + k}>{{ overdue: 'Overdue', today: 'Today', planned: 'Planned' }[k]} <em>{l.length}</em></h6>{l.map((a) => <ActivityRow key={a.id} a={a} compact />)}</div> : null; }) : <p className="muted dk-none">No activity is planned.</p>}
        <button type="button" className="dk-actnew" onClick={() => { close(); schedule(schema.key, rowId, title); }}><Icon name="plus" size={13} /> Schedule an activity</button></>)}
    </Drop>);
}
