// What a worksheet looks like for this user: fields, options, views. Read once, kept in the browser's cache, checked again now and then.
import { HOST_APP, ws as callWs, call, check, me } from './api.js';
import { MAP, NAMES } from '../gen/map.js';

const SYSTEM = new Set(['rowid', 'wfname', 'wfcuaids', 'wfcaid', 'wfctime', 'wfrtime', 'wfcotime', 'wfdtime', 'wfftime', 'wfstatus', 'daid', 'autoid', 'sharerange', 'uaid']);
const FRESH = 5 * 60 * 1000;
const STORE = 'operation-deck-4';
const mem = new Map(); // id -> {at, promise, value}
const nameOf = Object.fromEntries(Object.entries(NAMES).map(([n, i]) => [i, n]));

export const wsId = (name) => NAMES[name] || name;
export const wsName = (id) => nameOf[id] || '';

async function keep(key, value) { try { const c = await caches.open(STORE); await c.put('/deck/' + key, new Response(JSON.stringify({ at: Date.now(), value }))); } catch (e) { /* no cache here */ } }
async function kept(key) { try { const c = await caches.open(STORE); const r = await c.match('/deck/' + key); return r ? await r.json() : null; } catch (e) { return null; } }

const parse = (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } };
function slim(c) {
  const src = c.sourceControl || {}; const a = c.advancedSetting || {};
  const list = (c.options && c.options.length ? c.options : (src.options || [])).filter((o) => !o.isDeleted).sort((x, y) => (x.index || 0) - (y.index || 0));
  const o = { id: c.controlId, name: c.controlName, type: c.type, row: c.row, col: c.col, size: c.size, fp: c.fieldPermission || '111', cp: c.controlPermissions || '111' };
  if (c.attribute === 1) o.title = 1;
  if (list.length) o.options = list.map((x) => ({ key: x.key, value: x.value, color: x.color || '' }));
  if (c.type === 29 || c.type === 34 || c.type === 51) { o.to = c.dataSource; o.multi = c.type !== 29 || c.enumDefault === 2; if (c.sourceControlId) o.back = c.sourceControlId; }
  if (c.type === 30) { o.base = c.sourceControlType || src.type || 2; o.from = String(c.dataSource || '').replace(/\$/g, ''); if (o.base === 29) o.to = src.dataSource; }
  if (c.type === 53 || c.type === 37 || c.type === 38) o.out = c.enumDefault2;
  if (c.dot != null) o.dot = c.dot;
  if (a.suffix || c.unit) o.suffix = a.suffix || c.unit;
  if (a.prefix) o.prefix = a.prefix;
  if (a.max) o.max = a.max;
  if (a.numshow === '1') o.percent = 1;
  if (c.sectionId) o.tab = c.sectionId;
  if (c.required) o.required = 1;
  if (c.desc) o.desc = c.desc;
  return o;
}
// Fields a live business rule reads or acts on: a small form of our own must not write them.
// HAP answers such a view with groups, not with records: a board, a table with a grouping
const isGrouped = (v) => v.viewType === 1 || parse((v.advancedSetting || {}).groupsetting || '[]', []).length > 0;
function ruled(rules) {
  const ids = new Set();
  const walk = (list) => (list || []).forEach((f) => { if (f.controlId) ids.add(f.controlId); walk(f.groupFilters); });
  (rules || []).filter((r) => !r.disabled).forEach((r) => { walk(r.filters); (r.ruleItems || []).forEach((i) => (i.controls || []).forEach((c) => ids.add(c.controlId))); });
  return [...ids];
}
async function read(id) {
  const r = check(await callWs('getWorksheetInfo', { worksheetId: id, getTemplate: true, getViews: true, getRules: true, getSwitchPermit: true }), 'Reading the worksheet');
  if (!r.template) check({ resultCode: 7 }, 'Reading the worksheet');
  const fields = (r.template.controls || []).map(slim).sort((a, b) => (a.row - b.row) || (a.col - b.col));
  return { id, app: r.appId || HOST_APP, admin: r.roleType === 2, name: r.name, entity: r.entityName || '', allowAdd: !!r.allowAdd && !(r.switches || []).some((x) => x.type === 10 && !x.state) /* the worksheet's own New button, which an app may switch off */, fields, ruled: ruled(r.rules),
    views: (r.views || []).map((v) => ({ id: v.viewId, name: v.name, type: v.viewType, all: !(v.filters || []).length, grouped: isGrouped(v), cols: v.customDisplay && (v.displayControls || []).length ? v.displayControls : (v.showControls || []) })) };
}
function index(s) {
  s.byId = Object.fromEntries(s.fields.map((c) => [c.id, c]));
  s.byName = {}; s.fields.forEach((c) => { if (!s.byName[c.name] || s.byName[c.name].fp[0] === '0') s.byName[c.name] = c; });
  s.titleField = s.fields.find((c) => c.title) || s.fields[0];
  s.key = nameOf[s.id] || s.name;
  return s;
}
export function getSchema(idOrName) {
  const id = wsId(idOrName); const hit = mem.get(id);
  if (hit && (Date.now() - hit.at < FRESH || hit.busy)) return hit.promise;
  const renew = () => read(id).then((s) => { keep(`${me.id}/${id}`, s); return index(s); });
  if (hit) { // old: answer with it, read again behind it
    hit.busy = true; renew().then((s) => mem.set(id, { at: Date.now(), promise: Promise.resolve(s) }), () => { hit.at = Date.now(); hit.busy = false; });
    return hit.promise;
  }
  const entry = { at: Date.now(), promise: null };
  entry.promise = kept(`${me.id}/${id}`).then((k) => {
    if (!k || Date.now() - k.at > 7 * 864e5) return renew();
    if (Date.now() - k.at > FRESH) renew().then((s) => mem.set(id, { at: Date.now(), promise: Promise.resolve(s) }), () => {});
    return index(k.value);
  });
  mem.set(id, entry);
  entry.promise.catch(() => mem.delete(id));
  return entry.promise;
}

// The server refused what the kept worksheet allows: the user's role was changed. Read it again; true when it is not the same any more.
const twice = new Map();
export async function changedRights(schema) {
  const sign = (s) => `${s.admin}|${s.views.map((v) => v.id)}|${s.fields.length}`; let hit = twice.get(schema.id);
  if (!hit || Date.now() - hit.at > 60000) {
    hit = { at: Date.now(), p: read(schema.id).then((v) => { keep(`${me.id}/${schema.id}`, v); index(v); mem.set(schema.id, { at: Date.now(), promise: Promise.resolve(v) }); return v; }).catch(() => null) };
    twice.set(schema.id, hit);
  }
  const v = await hit.p; if (!v || sign(v) === sign(schema)) return false; // read once, but every part of the page that still holds the old one gets it
  Object.assign(schema, v); return true;
}

// ---------- which worksheets this user finds in the app ----------
// Kept in the browser: `run` answers at once from there and looks again behind it.
const once = new Map();
function remember(key, renew, good = (v) => !!v) {
  if (once.has(key)) return once.get(key);
  const fresh = () => renew().then((v) => { if (good(v)) keep(`${me.id}/${key}`, v); return v; });
  const p = kept(`${me.id}/${key}`).then((k) => { if (!k || !good(k.value)) return fresh(); if (Date.now() - k.at > FRESH) fresh().then((v) => once.set(key, Promise.resolve(v)), () => {}); return k.value; });
  once.set(key, p); p.catch(() => once.delete(key)); return p;
}
const hostMenu = () => remember(`menu/${HOST_APP}`, async () => {
  const r = await call('homeApp', 'getApp', { appId: HOST_APP, getSection: true });
  const out = {}; const walk = (list) => (list || []).forEach((s) => { (s.workSheetInfo || []).forEach((w) => { out[w.workSheetId] = 1; }); walk(s.childSections); });
  walk(r && r.sections); return out;
}, (v) => v && Object.keys(v).length > 0);
// A worksheet of the app around this page is in its menu; one of another app is asked for by itself.
export async function canOpen(idOrName) {
  const id = wsId(idOrName);
  try { if ((await hostMenu())[id]) return true; } catch (e) { /* asked below */ }
  // HAP answers for a worksheet the role has no view of, too: it has no views then, and nothing in it can be read
  if (mem.has(id)) return getSchema(id).then((s) => s.admin || s.views.length > 0, (e) => e.code !== 7 && e.code !== 4);
  try { const r = await remember(`can/${id}`, async () => { const x = await callWs('getWorksheetInfo', { worksheetId: id, getViews: true }); return { ok: !x || ((x.resultCode === undefined || x.resultCode === 1) && (!x.views || x.views.length > 0)) ? 1 : 0 }; }); return !!r.ok; } catch (e) { return true; }
}

// ---------- names of the module files -> fields of the worksheet ----------
// 'Name', 'Name#2' (the second of that name), 'Name:month' (dates), 'Name|Label'
export function parseRef(ref) {
  if (ref && typeof ref === 'object') { const p = parseRef(ref.f); return { ...ref, name: p.name, interval: ref.interval || p.interval, label: ref.label || p.label }; }
  let s = String(ref); let label; let interval;
  const bar = s.lastIndexOf('|'); if (bar > 0) { label = s.slice(bar + 1); s = s.slice(0, bar); }
  const m = s.match(/^(.*):(day|week|month|quarter|year)$/); if (m) { s = m[1]; interval = m[2]; }
  return { name: s, interval, label };
}
export const missing = new Set();
export function anyField(schema, ref) {
  if (!schema) return null;
  const name = parseRef(ref).name;
  const known = (MAP[schema.key] || {}).f || {};
  const c = schema.byId[known[name]] || schema.byId[name] || schema.byName[name] || null;
  if (!c) missing.add(`${schema.key}: ${name}`);
  return c;
}
// What the user may not read does not exist for the page: no column, label, group, filter, measure, tab. Only the
// conditions sent to the server use anyField: there the server decides.
export const field = (schema, ref) => { const c = anyField(schema, ref); return mayRead(c) ? c : null; };
export const buttonId = (schema, name) => ((MAP[schema.key] || {}).b || {})[name] || null;
export const mayRead = (c) => c && c.cp[0] !== '0';
export const mayWrite = (c) => c && c.type !== 30 && c.cp[0] !== '0' && c.cp[1] !== '0' && c.fp[0] !== '0' && c.fp[1] !== '0'; // 30: a look-up
export const isSystem = (c) => SYSTEM.has(c.id) || c.id === 'rowid';
export { parse };
