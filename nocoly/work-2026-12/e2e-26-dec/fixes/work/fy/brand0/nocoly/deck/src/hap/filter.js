// Domains of the module files -> the filter form the server understands, and the same test made here in the page.
// [ [field, op, value], … ] all of them;  {or:[…]}  one of them;  {and:[…]} inside an or.
// ops: = != in 'not in' contains 'not contains' set 'not set' > >= < <= between     values: 'me', 'today', 'today-7', labels of options, names of records, '$Field' (see fill)
import { anyField, field, wsId } from './schema.js';
import { kind, keys, choices, links, linkCount, people, num, has, isOn, unwrap, text, today, addDays, addMonths, bucket, PEOPLE } from './format.js';

const OPS = new Set(['=', '!=', 'in', 'not in', 'contains', 'not contains', 'set', 'not set', '>', '>=', '<', '<=', 'between']);
export const isAtom = (n) => Array.isArray(n) && n.length >= 2 && typeof n[1] === 'string' && OPS.has(n[1]) && !Array.isArray(n[0]);
const ID = /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i;

// every domain as "all of (one of …)"
export function clauses(node) {
  if (!node) return [];
  if (isAtom(node)) return [[node]];
  if (Array.isArray(node)) return node.flatMap(clauses);
  if (node.and) return node.and.flatMap(clauses);
  if (node.or) return node.or.map((n) => clauses(n)).reduce((acc, cl) => (cl.length ? acc.flatMap((a) => cl.map((c) => [...a, ...c])) : acc), [[]]);
  return [];
}
// '$Field' in a domain is what a record holds in that field, '$id' the record itself: `row` of the worksheet `schema`.
export function fill(domain, schema, row) {
  const held = (n) => { if (n === 'id') return row.rowid; const c = field(schema, n); const v = c ? unwrap(c, row[c.id]) : ''; const k = kind(c); return k === 'rel' || k === 'rels' ? links(v).map((x) => x.id) : k === 'user' ? people(v).map((x) => x.id) : k === 'opt' || k === 'opts' ? choices(c, v).map((o) => o.value) : has(v) ? v : []; };
  const walk = (n) => (typeof n === 'string' ? (n[0] === '$' ? held(n.slice(1)) : n) : Array.isArray(n) ? n.map(walk) : n && typeof n === 'object' ? Object.fromEntries(Object.entries(n).map(([k, v]) => [k, walk(v)])) : n);
  return walk(domain);
}
export const varsIn = (domain) => [...JSON.stringify(domain || []).matchAll(/"\$([^"]+)"/g)].map((m) => m[1]).filter((n) => n !== 'id');
// What a domain says all its records have in common, as a row: [['Project', '=', id]] -> that project.
export function heldBy(schema, domain) {
  const row = {}; clauses(domain).forEach((cl) => { const [ref, op, v] = cl.length === 1 ? cl[0] : []; const c = op === '=' && typeof v === 'string' ? field(schema, ref) : null; if (c) row[c.id] = ['rel', 'rels'].includes(kind(c)) ? [{ sid: v }] : v; }); return row;
}
export function when(v) { // 'today', 'today+7', 'month', 'month-1', 'year' -> a day
  const s = String(v); let m = s.match(/^(today|week|month|quarter|year)([+-]\d+)?$/);
  if (!m) return s;
  const n = Number(m[2] || 0); const t = today();
  if (m[1] === 'today') return addDays(t, n);
  const b = bucket(t, m[1]).from; return m[1] === 'week' ? addDays(b, 7 * n) : addMonths(b, n * { month: 1, quarter: 3, year: 12 }[m[1]]);
}
let namesOf = async () => []; let find = async () => []; // set by rows.js: [{id, name}] of a worksheet, all of a small one or those a word finds
export const setNamesOf = (all, word) => { namesOf = all; find = word; };

const NEVER = { never: true };
const NUM = { '=': 2, '!=': 6, '>': 13, '>=': 14, '<': 15, '<=': 16 };
const DAY = { '>': 33, '>=': 34, '<': 35, '<=': 36 };
async function atom(schema, [ref, op, value]) {
  const c = anyField(schema, ref); if (!c) return NEVER;
  if (Array.isArray(value) && !value.length) return op === '!=' || op === 'not in' ? null : NEVER; // one of nothing
  const k = kind(c);
  const base = { controlId: c.id, dataType: c.type === 30 ? c.base : (c.type === 31 || c.type === 37 || c.type === 53) ? ({ num: 6, money: 6, date: 15, datetime: 16, bool: 36 }[k] || 2) : c.type, spliceType: 1, filterType: 0, dateRange: 0, dateRangeType: 0, value: '', values: [], minValue: '', maxValue: '', isAsc: false, dynamicSource: [], advancedSetting: {}, isGroup: false, groupFilters: [], emptyRule: 0 };
  if (k === 'bool') { const on = op === 'set' || ((op === '=') === !!(value === true || value === 1 || value === '1' || value === 'on')); return { ...base, filterType: on ? 2 : 6, value: '1', values: ['1'] }; }
  if (op === 'set') return { ...base, filterType: 8 };
  if (op === 'not set') return { ...base, filterType: 7 };
  const list = Array.isArray(value) ? value : [value]; const no = op === '!=' || op === 'not in';
  if (k === 'opt' || k === 'opts') {
    if (op === 'contains') { const w = String(value).toLowerCase(); const ks = (c.options || []).filter((o) => o.value.toLowerCase().includes(w)).map((o) => o.key); return ks.length ? { ...base, filterType: 2, values: ks } : NEVER; }
    const ks = list.map((x) => (c.options || []).find((o) => o.key === x || o.value === x)).filter(Boolean).map((o) => o.key);
    return ks.length ? { ...base, filterType: no ? 6 : 2, values: ks } : NEVER;
  }
  if (k === 'rel' || k === 'rels' || k === 'lines') {
    if (op === 'contains') { const ids = (await find(c.to, String(value))).map((r) => r.id); return ids.length ? { ...base, dataType: 29, filterType: 24, values: ids } : NEVER; }
    let ids = list.filter((x) => ID.test(x)); const names = list.filter((x) => !ID.test(x));
    if (names.length) { const all = await namesOf(c.to); ids = ids.concat(all.filter((r) => names.includes(r.name)).map((r) => r.id)); }
    return ids.length ? { ...base, dataType: 29, filterType: no ? 25 : 24, values: ids } : (no ? null : NEVER);
  }
  if (k === 'user') {
    if (op === 'contains') { const w = String(value).toLowerCase(); const l = [...PEOPLE.values()].filter((p) => p.name.toLowerCase().includes(w)); return l.length ? { ...base, filterType: 2, values: l.map((p) => p.id) } : NEVER; }
    const vs = list.map((x) => (x === 'me' ? 'user-self' : (x && x.id) || x));
    return { ...base, filterType: no ? 6 : 2, values: vs };
  }
  if (k === 'date' || k === 'datetime') {
    const day = (x) => when(x).slice(0, 10);
    if (op === '=' ) return { ...base, filterType: 31, dateRange: 18, minValue: day(value), maxValue: day(value) };
    if (op === 'between') return { ...base, filterType: 31, dateRange: 18, minValue: day(value[0]), maxValue: day(value[1]) };
    return { ...base, filterType: DAY[op], dateRange: 18, dateRangeType: 3, value: day(value) };
  }
  if (k === 'num' || k === 'money' || k === 'star') {
    if (op === 'between') return { ...base, filterType: 11, minValue: String(value[0]), maxValue: String(value[1]) };
    return { ...base, filterType: NUM[op] || 2, value: String(value), values: k === 'star' ? list.map(String) : [] };
  }
  const type = { '=': 2, in: 2, '!=': 6, 'not in': 6, contains: 1, 'not contains': 5 }[op] || 1;
  return { ...base, filterType: type, values: list.map(String), value: '' };
}
// -> {controls, never}
export async function compile(schema, domain) {
  const out = [];
  for (const cl of clauses(domain)) {
    const made = await Promise.all(cl.map((a) => atom(schema, a)));
    if (made.some((a) => a === null)) continue;            // "not one of nothing": always true
    const good = made.filter((a) => a !== NEVER);
    if (!good.length) return { controls: [], never: true };
    out.push(good);
  }
  if (out.every((g) => g.length === 1)) return { controls: out.map((g) => g[0]), never: false };
  return { controls: out.map((g) => ({ controlId: '', dataType: 0, spliceType: 1, filterType: 0, isGroup: true, groupFilters: g.map((a) => ({ ...a, spliceType: 2 })) })), never: false };
}

// ---------- the same test on a row already here ----------
function testAtom(schema, row, [ref, op, value], meId) {
  const c = field(schema, ref); if (!c) return false;
  const v = unwrap(c, row[c.id]); const k = kind(c); const list = (Array.isArray(value) ? value : [value]); const no = op === '!=' || op === 'not in';
  if (k === 'bool') return (op === 'set') ? isOn(v) : op === 'not set' ? !isOn(v) : (isOn(v) === !!(value === true || value === 1 || value === '1' || value === 'on')) !== no;
  const filled = k === 'rels' || k === 'lines' ? linkCount(v) > 0 : k === 'rel' ? links(v).length > 0 : has(v);
  if (op === 'set') return filled; if (op === 'not set') return !filled; if (Array.isArray(value) && !value.length) return no;
  let hit;
  if (k === 'opt' || k === 'opts') { const ks = keys(v); const names = (c.options || []).filter((o) => ks.includes(o.key)).map((o) => o.value); hit = list.some((x) => ks.includes(x) || names.includes(x)); return no ? !hit : hit; }
  if (k === 'rel' || k === 'rels') { const l = links(v); hit = list.some((x) => l.some((r) => r.id === x || r.name === x)); return no ? !hit : hit; }
  if (k === 'user') { const p = people(v); hit = list.some((x) => p.some((u) => u.id === (x === 'me' ? meId : (x && x.id) || x))); return no ? !hit : hit; }
  if (k === 'date' || k === 'datetime') { if (!filled) return false; const d = String(v).slice(0, 10); if (op === 'between') return d >= when(value[0]).slice(0, 10) && d <= when(value[1]).slice(0, 10); const w = when(value).slice(0, 10); return { '=': d === w, '!=': d !== w, '>': d > w, '>=': d >= w, '<': d < w, '<=': d <= w }[op]; }
  if (k === 'num' || k === 'money' || k === 'star') { const n = num(v); if (op === 'between') return n >= num(value[0]) && n <= num(value[1]); const w = num(value); return { '=': n === w, '!=': n !== w, '>': n > w, '>=': n >= w, '<': n < w, '<=': n <= w }[op]; }
  const t = text(c, v).toLowerCase(); hit = list.some((x) => (op.includes('contains') ? t.includes(String(x).toLowerCase()) : t === String(x).toLowerCase()));
  return no || op === 'not contains' ? !hit : hit;
}
export const matches = (schema, row, domain, meId) => clauses(domain).every((cl) => cl.some((a) => testAtom(schema, row, a, meId)));
export { wsId };
