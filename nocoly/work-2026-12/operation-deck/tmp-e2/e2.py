from rep import run
run([
# ---- rows.js: stages, their place
('src/hap/rows.js', "import { compile, setNamesOf } from './filter.js';", "import { compile, fill, setNamesOf } from './filter.js';"),
('src/hap/rows.js', "export async function record(id, rowId) {", """// The stages behind a relation, in order; and which of them a record may stand in. conf = {sort, fold, domain} of a module
// file: with [['Projects', '=', '$Project']] a task is offered the stages of its own project only. null: every stage.
export async function stages(c, conf) {
  const s = await getSchema(c.to); const f = conf.fold && field(s, conf.fold); const r = await searchAll({ ws: c.to, sort: [{ f: conf.sort || s.titleField.id }], fields: [conf.sort, conf.fold].filter(Boolean), cap: 500 });
  return r.rows.map((x) => ({ key: x.rowid, label: text(s.titleField, x[s.titleField.id]), fold: f ? F.isOn(x[f.id]) : false }));
}
export async function offered(c, conf, schema, row) {
  if (!conf || !conf.domain) return null; const r = await searchAll({ ws: c.to, domain: fill(conf.domain, schema, row), fields: [], cap: 500 }); return new Set(r.rows.map((x) => x.rowid));
}
export async function record(id, rowId) {"""),
('src/hap/rows.js', "onChange((id) => ranks.delete(id));", "onChange((id) => ranks.delete(id));\nexport const placeOf = (c, key) => { if (kind(c) === 'opt') return (c.options || []).findIndex((o) => o.key === key); const m = ranks.get(c.to); return m && m.has(key) ? m.get(key) : -1; }; // -1: no order known"),
# ---- actions.js: `if` of columns and buttons, stars, stages, defaults
('src/engine/actions.js', "import { kind, isNumber, isMoney } from '../hap/format.js';", "import { varsIn } from '../hap/filter.js';\nimport { kind, isNumber, isMoney } from '../hap/format.js';\nimport { me } from '../hap/api.js';"),
('src/engine/actions.js', "// Every field name an action reads, for the calls that keep only these.\nexport function fieldsOf(schema, action, extra = []) {\n  const out = columns(schema, action).filter((c) => c.c).map((c) => c.c.id); const add =", "// Every field name an action reads, for the calls that keep only these.\nexport function fieldsOf(schema, action, extra = []) {\n  const cols = columns(schema, action); const out = cols.filter((c) => c.c).map((c) => c.c.id); const add ="),
('src/engine/actions.js', "((action.list || {}).tones || []).forEach((r) => refsIn(r.when).forEach(add)); extra.forEach(add);", "((action.list || {}).tones || []).forEach((r) => refsIn(r.when).forEach(add)); cols.concat((action.list || {}).buttons || []).forEach((c) => refsIn(c.if).forEach(add)); varsIn((k.columns || {}).domain).forEach(add); extra.forEach(add);"),
('src/engine/actions.js', "  Object.entries(o || {}).forEach(([n, v]) => { const c = field(schema, n); if (!c) return; const k = kind(c); const opt = (c.options || []).find((x) => x.value === v); out[c.id] = k === 'opt' || k === 'opts' ? (opt ? JSON.stringify([opt.key]) : '') : k === 'bool' ? (v ? '1' : '0') : String(v); });", "  Object.entries(o || {}).forEach(([n, v]) => { const c = field(schema, n); if (!c || c.type === 30) return; const k = kind(c); const opt = (c.options || []).find((x) => x.value === v); out[c.id] = k === 'opt' || k === 'opts' ? (opt ? JSON.stringify([opt.key]) : String(v)[0] === '[' ? v : '') : k === 'bool' ? (v ? '1' : '0') : k === 'user' && v === 'me' ? JSON.stringify([{ accountId: me.id, fullname: me.name, avatar: me.avatar }]) : String(v); });"),
# ---- search.js: archived the other way round
('src/engine/search.js', "export function filtersOf(action) {", "// `active: 'Active'` hides what is not active, `active: '!Archived'` what is archived\nconst activeOf = (action) => ({ f: String(action.active).replace(/^!/, ''), on: String(action.active)[0] !== '!' });\nexport function filtersOf(action) {"),
('src/engine/search.js', "domain: [[action.active, '=', false]] });", "domain: [[activeOf(action).f, '=', !activeOf(action).on]] });"),
('src/engine/search.js', "export function onlyActive(action, wanted) { return action.active && !refsIn(wanted).includes(action.active) ? [[action.active, '=', true]] : []; }", "export function onlyActive(action, wanted) { if (!action.active) return []; const { f, on } = activeOf(action); return refsIn(wanted).includes(f) ? [] : [[f, '=', on]]; }"),
])
