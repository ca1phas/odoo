// Reading rows: one page, all matching rows (for groups, charts, pivots), one record, related records, sums.
import { useEffect, useRef, useState } from 'react';
import { ws, check, onChange, changed, me } from './api.js';
import { getSchema, field, wsId, canOpen, changedRights } from './schema.js';
import { compile, fill, setNamesOf } from './filter.js';
import { SEQUENCE } from '../gen/map.js';
import * as F from './format.js';

const { kind, text, links, num, today } = F;

export const CAP = 4000; // more rows than this are not grouped in the page
const CHUNK = 250;

const sorts = (schema, sort) => (sort || []).map((s) => { const c = field(schema, s.f); return c && { controlId: c.id, datatype: c.type === 30 ? c.base : c.type, isAsc: !s.desc }; }).filter(Boolean);
// The plain request decides which rows this user sees. It leaves out fields that no view of the worksheet shows, of any
// kind: a second request, the one of the record picker, brings only those values, by record id. Which fields these are
// is learned once and kept, so that both requests run side by side from then on.
const lazy = (() => { try { return JSON.parse(localStorage.getItem('deck:lazy') || '{}'); } catch (e) { return {}; } })();
const learn = (id, ids) => { lazy[id] = [...new Set((lazy[id] || []).concat(ids))]; try { localStorage.setItem('deck:lazy', JSON.stringify(lazy)); } catch (e) { /* only slower */ } };
const blank = new Map(); // fields found empty for all rows a moment ago
const ID_FILTER = (values) => [{ controlId: 'rowid', dataType: 2, spliceType: 1, filterType: 2, dateRange: 0, dateRangeType: 0, value: '', values, minValue: '', maxValue: '', dynamicSource: [], advancedSetting: {}, isGroup: false, groupFilters: [] }];
const filled = (v) => v !== undefined && v !== null && v !== '' && v !== '[]';
function merge(rows, more, ids) { const by = new Map((more || []).map((r) => [r.rowid, r])); const left = []; rows.forEach((r) => { const m = by.get(r.rowid); if (m) ids.forEach((i) => { if (filled(m[i])) r[i] = m[i]; }); else left.push(r); }); return left; }
const once = (schema, viewId, extra) => ws('getFilterRows', { appId: schema.app, worksheetId: schema.id, viewId, searchType: 1, status: 1, pageIndex: 1, pageSize: 80, keyWords: '', filterControls: [], sortControls: [], isGetWorksheet: false, ...extra });
const send = async (schema, viewId, extra) => { const r = await once(schema, viewId, extra); if (!r || r.resultCode !== 7) return r; const e = new Error('rights'); e.r = r; throw e; };
// A role's view with groups is asked in the record picker's way (getType 7): plain records of that view, the same ones as in its groups (compared
// on 25 Dec 2026: 72 of 72, none of another person's); only their number is missing in the answer and is asked for beside it.
const total = async (schema, viewId, { filterControls = [], keyWords = '' }) => { const n = Number(await ws('getFilterRowsTotalNum', { appId: schema.app, worksheetId: schema.id, viewId, searchType: 1, status: 1, pageIndex: 1, pageSize: 50, keyWords, filterControls, sortControls: [] })); return Number.isFinite(n) ? n : null; };
const through = async (schema, v, extra) => { if (!v.grouped) return send(schema, v.id, extra); const [r, n] = await Promise.all([send(schema, v.id, { ...extra, getType: 7 }), total(schema, v.id, extra).catch(() => null)]); return r && n !== null ? { ...r, count: n } : r; };
// An administrator reads a list as a whole. What a role may see lies in its views: it reads through a view it may open, a complete one
// where there is one, else the one that holds most of what is asked for (looked up once for each question, kept five minutes).
const lens = new Map();
async function eye(schema, filterControls) {
  if (schema.admin) return schema.id;
  const open = schema.views.filter((v) => ![4, 5, 7].includes(v.type)); /* no calendars, gantts, resources */ const whole = open.find((v) => v.all && v.type === 0) || open.find((v) => v.all);
  if (!schema.views.length) { const e = new Error('rights'); e.r = { resultCode: 7 }; throw e; } // perhaps another role's worksheet is still kept here: ask() looks again
  if (whole || open.length < 2) return (whole || open[0] || schema.views[0]).id;
  const key = schema.id + JSON.stringify(filterControls || []); const hit = lens.get(key); if (hit && Date.now() - hit.at < 3e5) return hit.p;
  const p = (async () => { const n = await Promise.all(open.map((v) => (v.grouped ? total(schema, v.id, { filterControls }).then((n) => (n === null ? -1 : n), () => -1) : send(schema, v.id, { pageSize: 1, filterControls }).then((r) => (r && r.resultCode === 1 ? r.count || 0 : -1), () => -1)))); return open[n.indexOf(Math.max(...n))].id; })();
  if (lens.size > 300) lens.clear(); lens.set(key, { at: Date.now(), p }); p.catch(() => lens.delete(key)); return p;
}
// getType 7, the record picker's mode, sees past the views: its answers only fill in values of rows that the plain request returned
// (a role may not name the whole worksheet at all: without a view the server answers it by what the role may open)
const from = new Map(); // the view a role read a row through: the record is opened and changed through the same one, without looking through all views again
const go = async (schema, extra) => {
  if (extra.getType === 7) return send(schema, schema.admin ? schema.id : '', extra);
  const v = await eye(schema, extra.filterControls); if (schema.admin) return send(schema, v, extra); const r = await through(schema, schema.views.find((x) => x.id === v) || { id: v }, extra);
  schema.eye = v; if (from.size > 8000) from.clear(); ((r && r.data) || []).forEach((x) => from.set(x.rowid, v)); return r;
};
const ask = async (schema, extra) => { // refused: perhaps the role was changed since the worksheet was read; then once more
  try { return await go(schema, extra); } catch (e) { if (!e.r) throw e; if (!(await changedRights(schema))) return e.r; lens.clear(); return go(schema, extra).catch((x) => { if (x.r) return x.r; throw x; }); }
};
async function byIds(schema, rows) { const out = []; for (let i = 0; i < rows.length; i += CHUNK) { const part = rows.slice(i, i + CHUNK); const r = await ask(schema, { getType: 7, pageSize: part.length, filterControls: ID_FILTER(part.map((x) => x.rowid)) }); out.push(...((r && r.data) || [])); } return out; }
export async function complete(schema, rows, need) {
  const open = (need || []).filter((i) => { const c = schema.byId[i]; return c && !rows.some((r) => filled(r[i])) && !(Date.now() - (blank.get(schema.id + i) || 0) < 3e5); });
  if (!rows.length || !open.length) return rows;
  try { const more = await byIds(schema, rows); merge(rows, more, open); const got = open.filter((i) => more.some((r) => filled(r[i]))); if (got.length) learn(schema.id, got); open.filter((i) => !got.includes(i)).forEach((i) => blank.set(schema.id + i, Date.now())); } catch (e) { /* the values stay empty, the rows are right */ }
  return rows;
}
// HAP's word search looks at the first five words only: the words after them are looked for among the records that these five bring.
async function narrow(schema, controls, q) {
  const w = q.split(/\s+/).filter(Boolean); if (w.length < 6) return { controls, q }; const five = w.splice(0, 5).join(' '); const ids = [];
  for (let page = 1; ids.length < CAP; page++) { const l = check(await ask(schema, { pageIndex: page, pageSize: CHUNK, keyWords: five, filterControls: controls }), 'Reading the records').data || []; ids.push(...l.map((r) => r.rowid)); if (l.length < CHUNK) break; }
  return ids.length ? narrow(schema, ID_FILTER(ids), w.join(' ')) : { never: true };
}
async function fetchRows(schema, all, { q: typed = '', sort, page = 1, size = 80, need }) {
  const { controls, q, never } = await narrow(schema, all, typed); if (never) return { rows: [], total: 0 };
  const base = { pageIndex: page, pageSize: size, keyWords: q, filterControls: controls, sortControls: sorts(schema, sort) }; const known = (need || []).filter((i) => (lazy[schema.id] || []).includes(i));
  const [r, more] = await Promise.all([ask(schema, base).then((x) => check(x, 'Reading the records')), known.length ? ask(schema, { ...base, getType: 7 }).catch(() => null) : null]);
  const rows = r.data || [];
  if (more) { const left = merge(rows, more.data, known); if (left.length) merge(left, await byIds(schema, left).catch(() => []), known); }
  await complete(schema, rows, need);
  return { rows, total: r.count == null ? rows.length : r.count };
}
export async function search({ ws: id, domain, q, sort, page, size, fields }) {
  const schema = await getSchema(id); const f = await compile(schema, domain);
  if (f.never) return { rows: [], total: 0 };
  return fetchRows(schema, f.controls, { q, sort, page, size, need: fields });
}
// Only what the screen needs is kept of each row: a full row of a big worksheet is 13 KB.
function trim(row, ids) {
  if (!ids) return row;
  const o = { rowid: row.rowid, ctime: row.ctime, utime: row.utime, allowedit: row.allowedit };
  ids.forEach((i) => { const v = row[i]; if (v !== undefined) o[i] = typeof v === 'string' && v.length > 300 && v.startsWith('[{"sid"') ? links(v).map((x) => ({ sid: x.id, name: x.name })) : v; if (row['rq' + i] !== undefined) o['rq' + i] = row['rq' + i]; });
  return o;
}
const shelf = new Map(); // answers of the last half minute
onChange(() => shelf.clear());
export async function searchAll({ ws: id, domain, q = '', sort, fields, cap = CAP, groups }) {
  const schema = await getSchema(id); if (groups) await Promise.all(groups.map((g) => rank(field(schema, g)).catch(() => {}))); const f = await compile(schema, domain);
  if (f.never) return { rows: [], total: 0 };
  const ids = fields && [...new Set(fields.map((r) => (field(schema, r) || {}).id).filter(Boolean).concat(schema.titleField.id))];
  const key = JSON.stringify([schema.id, f.controls, q, sort, ids]); const hit = shelf.get(key);
  if (hit && Date.now() - hit.at < 30000) return hit.p;
  const p = (async () => {
    const first = await fetchRows(schema, f.controls, { q, sort, page: 1, size: CHUNK, need: ids });
    const rows = first.rows.map((r) => trim(r, ids)); const total = first.total; const pages = Math.ceil(Math.min(total, cap) / CHUNK);
    const rest = []; for (let n = 2; n <= pages; n++) rest.push(n);
    const got = {};
    await Promise.all(Array.from({ length: Math.min(5, rest.length) }, async () => { while (rest.length) { const n = rest.shift(); got[n] = (await fetchRows(schema, f.controls, { q, sort, page: n, size: CHUNK, need: ids })).rows.map((r) => trim(r, ids)); } }));
    for (let n = 2; n <= pages; n++) rows.push(...(got[n] || []));
    const seen = new Set(); return { rows: rows.filter((r) => !seen.has(r.rowid) && seen.add(r.rowid)), total };
  })();
  [...shelf].forEach(([k, x], i) => { if (Date.now() - x.at > 30000 || i < shelf.size - 11) shelf.delete(k); }); // never more than a dozen
  shelf.set(key, { at: Date.now(), p }); p.catch(() => shelf.delete(key));
  return p;
}
export async function count({ ws: id, domain }) { return (await search({ ws: id, domain, size: 1 })).total; }

// Records of a small worksheet by name (stages, teams, tags …), kept for a minute.
const small = new Map();
onChange((id) => small.delete(id));
export async function names(idOrName) {
  const id = wsId(idOrName); const hit = small.get(id); if (hit && Date.now() - hit.at < 60000) return hit.p;
  const p = (async () => { const s = await getSchema(id); const r = await searchAll({ ws: id, fields: [], cap: 1000 }); return r.rows.map((x) => ({ id: x.rowid, name: text(s.titleField, x[s.titleField.id]) })); })();
  small.set(id, { at: Date.now(), p }); p.catch(() => small.delete(id)); return p;
}
const found = async (id, q) => { const s = await getSchema(id); const r = await searchAll({ ws: id, q, fields: [] }); return r.rows.map((x) => ({ id: x.rowid, name: text(s.titleField, x[s.titleField.id]) })); };
setNamesOf((id) => names(id), found);

// The stages behind a relation, in order; and which of them a record may stand in. conf = {sort, fold, domain} of a module
// file: with [['Projects', '=', '$Project']] a task is offered the stages of its own project only. null: every stage.
export async function stages(c, conf) {
  const s = await getSchema(c.to); const f = conf.fold && field(s, conf.fold); const r = await searchAll({ ws: c.to, sort: [{ f: conf.sort || s.titleField.id }], fields: [conf.sort, conf.fold].filter(Boolean), cap: 500 });
  return r.rows.map((x) => ({ key: x.rowid, label: text(s.titleField, x[s.titleField.id]), fold: f ? F.isOn(x[f.id]) : false }));
}
export async function offered(c, conf, schema, row) {
  if (!conf || !conf.domain) return null; const r = await searchAll({ ws: c.to, domain: fill(conf.domain, schema, row), fields: [], cap: 500 }); return new Set(r.rows.map((x) => x.rowid));
}
export async function record(id, rowId) {
  const schema = await getSchema(id);
  const open = (viewId) => ws('getRowDetail', { appId: schema.app, worksheetId: schema.id, rowId, getType: 1, viewId }); let r = null; // the rights to change a record depend on the view, too
  if (!schema.admin && from.has(rowId)) { r = await open(from.get(rowId)); if (r && r.resultCode === 1) schema.eye = from.get(rowId); else { r = null; from.delete(rowId); } }
  if (!r) r = await open(schema.admin ? '' : (schema.eye = await eye(schema, ID_FILTER([rowId]))));
  check(r, 'Opening the record');
  let row = null; try { row = JSON.parse(r.rowData); } catch (e) { check(null, 'Opening the record'); }
  return { ...row, rowid: rowId, ctime: row.ctime || r.createTime, utime: row.utime || r.updateTime, _edit: r.allowEdit !== false && !r.isLock, _locked: !!r.isLock, _creator: r.createAccount, _owner: r.ownerAccount };
}
export async function related(id, rowId, controlId, { size = 500, page = 1, target, need } = {}) {
  const schema = await getSchema(id);
  const r = check(await ws('getRowRelationRows', { appId: schema.app, worksheetId: schema.id, rowId, controlId, pageIndex: page, pageSize: size, getWorksheet: false }), 'Reading the related records');
  if (target && need) await complete(target, r.data || [], need);
  return { rows: r.data || [], total: r.count == null ? (r.data || []).length : r.count };
}
// The few direct writes: a stage moved by hand, stars. The answer is read, a refusal is said.
export async function write(id, rowId, cells) {
  const schema = await getSchema(id);
  const r = await ws('updateWorksheetRow', { appId: schema.app, worksheetId: schema.id, rowId, newOldControl: cells, ...(schema.admin ? {} : { viewId: from.get(rowId) || await eye(schema, ID_FILTER([rowId])) }) }, { retry: false });
  const bad = r && r.badData && r.badData.length ? String(r.badData[0]).split(':').pop() : '';
  if (bad && r.resultCode !== 1) check({ resultCode: r.resultCode }, bad);
  check(r, 'Saving'); changed(schema.id); return r.data;
}

// ---------- open activities of a worksheet's records, one request for all of them ----------
export const ACT_LINK = { Leads: 'Lead', Orders: 'Order', Invoices: 'Invoice', Contacts: 'Contact', 'Purchase Orders': 'Purchase Order', Tasks: 'Task', Employees: 'Employee', Applicants: 'Applicant', 'Maintenance Requests': 'Maintenance Request', 'Manufacturing Orders': 'Manufacturing Order' };
const ACT_FIELDS = ['Summary', 'Activity Types', 'Due Date', 'Assigned To ', 'Status', 'Notes'];
export const ACT = { ws: 'Activities', done: 'Mark Done' };
export function activityOf(schema, r) {
  const g = (n) => { const c = field(schema, n); return c ? r[c.id] : ''; };
  const due = String(g('Due Date') || ''); const d = due.slice(0, 10); const t = today();
  return { id: r.rowid, summary: g('Summary') || '', type: (links(g('Activity Types'))[0] || {}).name || 'To-Do', due, user: g('Assigned To '), note: g('Notes') || '', state: !d ? 'planned' : d < t ? 'overdue' : d === t ? 'today' : 'planned' };
}
export async function activitiesOf(worksheet, rowId) {
  const link = ACT_LINK[worksheet]; if (!link || !(await canOpen(ACT.ws))) return rowId ? [] : {}; // a role without activities sees the records all the same
  const s = await getSchema(ACT.ws);
  const r = await searchAll({ ws: ACT.ws, domain: [['Status', '=', 'Scheduled'], [link, rowId ? '=' : 'set', rowId]], sort: [{ f: 'Due Date' }], fields: ACT_FIELDS.concat(link), cap: 1000 });
  if (rowId) return r.rows.map((x) => activityOf(s, x));
  const by = {}; const c = field(s, link);
  r.rows.forEach((x) => { const a = activityOf(s, x); links(x[c.id]).forEach((l) => { (by[l.id] = by[l.id] || []).push(a); }); });
  return by;
}
export const worst = (list) => (!list || !list.length ? '' : list.some((a) => a.state === 'overdue') ? 'overdue' : list.some((a) => a.state === 'today') ? 'today' : 'planned');

// ---------- hooks ----------
// Runs fn when its key changes and again when records change; keeps the last answer on screen meanwhile.
export function useLoad(fn, deps, { on = true, live = true } = {}) {
  const [st, set] = useState({ loading: on, data: undefined, error: null, key: null }); const [tick, setTick] = useState(0); const key = JSON.stringify(deps);
  const run = useRef(0);
  useEffect(() => (live ? onChange(() => setTick((t) => t + 1)) : undefined), [live]);
  useEffect(() => {
    if (!on) return undefined;
    const mine = ++run.current; set((s) => ({ ...s, loading: true, stale: s.key !== key }));
    fn().then((data) => { if (mine === run.current) set({ loading: false, data, error: null, key }); }, (error) => { if (window.__deckErrors && ![4, 7].includes(error.code)) window.__deckErrors.push(`load: ${error.message} ${String(error.stack || '').split('\n').slice(1, 3).join(' ').slice(0, 200)}`); if (mine === run.current) set((s) => ({ loading: false, data: s.key === key ? s.data : undefined, error, key })); });
    return () => { if (mine === run.current) run.current += 1; };
  }, [key, tick, on]);
  return { ...st, reload: () => setTick((t) => t + 1), first: st.loading && st.data === undefined };
}
export const useSchema = (id) => useLoad(() => getSchema(id), [id], { live: false, on: !!id });

// ---------- groups and sums ----------
export function groupKey(c, row, interval) { // the groups a row belongs to
  const v = row[c.id]; const k = kind(c); const none = [{ key: '', label: 'None' }];
  const { choices, people, bucket, isOn, unwrap, has } = F;
  if (k === 'opt' || k === 'opts') { const l = choices(c, v); return l.length ? l.map((o) => ({ key: o.key, label: o.value, color: o.color, order: c.options.findIndex((x) => x.key === o.key) })) : none; }
  if (k === 'rel' || k === 'rels') { const l = links(v); return l.length ? l.map((x) => ({ key: x.id, label: x.name })) : none; }
  if (k === 'user' || k === 'dept') { const l = people(v); return l.length ? l.map((x) => ({ key: x.id, label: x.name, avatar: x.avatar })) : none; }
  if (k === 'bool') return [{ key: isOn(v) ? '1' : '0', label: isOn(v) ? 'Yes' : 'No', order: isOn(v) ? 0 : 1 }];
  if (k === 'date' || k === 'datetime') { const b = bucket(v, interval || 'month'); return [{ ...b, order: b.key }]; }
  const t = text(c, unwrap(c, v)); return has(t) ? [{ key: t, label: t, order: k === 'num' || k === 'money' ? num(v) : undefined }] : none;
}
// Stages, teams and the like come in the order of their own Sequence, once it is known.
const ranks = new Map();
export async function rank(c) {
  if (!c || !c.to || !SEQUENCE[c.to] || ranks.has(c.to)) return; const r = await searchAll({ ws: c.to, sort: [{ f: SEQUENCE[c.to] }], fields: [], cap: 1000 }); ranks.set(c.to, new Map(r.rows.map((x, i) => [x.rowid, i])));
}
onChange((id) => ranks.delete(id));
export const placeOf = (c, key) => { if (kind(c) === 'opt') return (c.options || []).findIndex((o) => o.key === key); const m = ranks.get(c.to); return m && m.has(key) ? m.get(key) : -1; }; // -1: no order known
export function groupRows(c, rows, interval) {
  const place = c.to && ranks.get(c.to); const map = new Map();
  rows.forEach((r) => groupKey(c, r, interval).forEach((g) => { if (!map.has(g.key)) map.set(g.key, { ...g, ...(place && g.key ? { order: place.has(g.key) ? place.get(g.key) : 1e6 } : {}), rows: [] }); map.get(g.key).rows.push(r); }));
  return [...map.values()].sort((a, b) => (a.key === '' ? 1 : b.key === '' ? -1 : a.order !== undefined && b.order !== undefined ? (a.order < b.order ? -1 : a.order > b.order ? 1 : 0) : a.label.localeCompare(b.label)));
}
export const sumOf = (c, rows) => (c ? rows.reduce((a, r) => a + num(F.unwrap(c, r[c.id])), 0) : 0);
export { me };
