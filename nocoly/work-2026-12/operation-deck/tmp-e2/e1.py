from rep import run
run([
# ---- schema.js: a field the user may not read is no field for the page
('src/hap/schema.js', """export const missing = new Set();
export function field(schema, ref) {
  if (!schema) return null;
  const name = parseRef(ref).name;
  const known = (MAP[schema.key] || {}).f || {};
  const c = schema.byId[known[name]] || schema.byId[name] || schema.byName[name] || null;
  if (!c) missing.add(`${schema.key}: ${name}`);
  return c;
}
""", """export const missing = new Set();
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
"""),
('src/hap/schema.js', "export const mayWrite = (c) => c && c.cp[0] !== '0' && c.cp[1] !== '0' && c.fp[0] !== '0' && c.fp[1] !== '0';", "export const mayWrite = (c) => c && c.type !== 30 && c.cp[0] !== '0' && c.cp[1] !== '0' && c.fp[0] !== '0' && c.fp[1] !== '0'; // 30: a look-up"),
# ---- filter.js
('src/hap/filter.js', "// ops: = != in 'not in' contains 'not contains' set 'not set' > >= < <= between     values: 'me', 'today', 'today-7', labels of options, names of records\nimport { field, wsId } from './schema.js';", "// ops: = != in 'not in' contains 'not contains' set 'not set' > >= < <= between     values: 'me', 'today', 'today-7', labels of options, names of records, '$Field' (see fill)\nimport { anyField, field, wsId } from './schema.js';"),
('src/hap/filter.js', "export function when(v) { // 'today'", """// '$Field' in a domain is what a record holds in that field, '$id' the record itself: `row` of the worksheet `schema`.
export function fill(domain, schema, row) {
  const held = (n) => { if (n === 'id') return row.rowid; const c = field(schema, n); const v = c ? unwrap(c, row[c.id]) : ''; const k = kind(c); return k === 'rel' || k === 'rels' ? links(v).map((x) => x.id) : k === 'user' ? people(v).map((x) => x.id) : k === 'opt' || k === 'opts' ? choices(c, v).map((o) => o.value) : has(v) ? v : []; };
  const walk = (n) => (typeof n === 'string' ? (n[0] === '$' ? held(n.slice(1)) : n) : Array.isArray(n) ? n.map(walk) : n && typeof n === 'object' ? Object.fromEntries(Object.entries(n).map(([k, v]) => [k, walk(v)])) : n);
  return walk(domain);
}
export const varsIn = (domain) => [...JSON.stringify(domain || []).matchAll(/"\\$([^"]+)"/g)].map((m) => m[1]).filter((n) => n !== 'id');
// What a domain says all its records have in common, as a row: [['Project', '=', id]] -> that project.
export function heldBy(schema, domain) {
  const row = {}; clauses(domain).forEach((cl) => { const [ref, op, v] = cl.length === 1 ? cl[0] : []; const c = op === '=' && typeof v === 'string' ? field(schema, ref) : null; if (c) row[c.id] = ['rel', 'rels'].includes(kind(c)) ? [{ sid: v }] : v; }); return row;
}
export function when(v) { // 'today'"""),
('src/hap/filter.js', "  const c = field(schema, ref); if (!c) return NEVER;\n  const k = kind(c);", "  const c = anyField(schema, ref); if (!c) return NEVER;\n  if (Array.isArray(value) && !value.length) return op === '!=' || op === 'not in' ? null : NEVER; // one of nothing\n  const k = kind(c);"),
('src/hap/filter.js', "import { kind, keys, links, linkCount, people, num, has, isOn, unwrap, text, today, addDays, addMonths, bucket, PEOPLE } from './format.js';", "import { kind, keys, choices, links, linkCount, people, num, has, isOn, unwrap, text, today, addDays, addMonths, bucket, PEOPLE } from './format.js';"),
('src/hap/filter.js', "  if (op === 'set') return filled; if (op === 'not set') return !filled;\n  let hit;", "  if (op === 'set') return filled; if (op === 'not set') return !filled; if (Array.isArray(value) && !value.length) return no;\n  let hit;"),
# ---- format.js: decimals, stars, pictures
('src/hap/format.js', """  const n = num(v); const k = dot;
  nf[k] = nf[k] || new Intl.NumberFormat('en-US', { minimumFractionDigits: dot, maximumFractionDigits: dot });""", """  const n = num(v); const k = dot; // more than two decimals only where they say something: 15.00, 0.333333
  nf[k] = nf[k] || new Intl.NumberFormat('en-US', { minimumFractionDigits: Math.min(dot, 2), maximumFractionDigits: dot });"""),
('src/hap/format.js', "export const isOn = (v) => v === '1' || v === 1 || v === true || v === 'true';", """export const isOn = (v) => v === '1' || v === 1 || v === true || v === 'true';
// Stars: a rating, or a drop-down whose options stand in order (Low, Medium, High = no, one, two stars).
export const starsOf = (c, v) => (kind(c) === 'opt' ? { value: Math.max(0, (c.options || []).findIndex((o) => o.key === keys(v)[0])), max: (c.options || []).length - 1 } : { value: num(v), max: Number(c.max) || 0 });
export const starCell = (c, n) => ({ controlId: c.id, type: c.type, value: kind(c) === 'opt' ? JSON.stringify([c.options[n].key]) : String(n) });
export const picture = (c, v) => (kind(c) === 'user' ? (people(v)[0] || {}).avatar : (files(v)[0] || {}).thumb) || ''; // of an attachment or of a person"""),
])
