// The module files as the screens use them.
import { MODULES } from '../modules/index.js';
import { parseRef, field, mayRead, isSystem } from '../hap/schema.js';
import { varsIn } from '../hap/filter.js';
import { kind, isNumber, isMoney } from '../hap/format.js';
import { me } from '../hap/api.js';

export const MONEY_HOME = 'RM';
export function getAction(ref, moduleKey) {
  if (!ref) return null; const s = String(ref); const i = s.indexOf('.');
  const mk = i > 0 ? s.slice(0, i) : moduleKey; const key = i > 0 ? s.slice(i + 1) : s; const m = MODULES[mk]; const a = m && m.actions[key];
  return a ? { ...a, key, module: mk, views: a.views || (a.dash ? ['dash'] : ['list']) } : null;
}
// The best action to show a record of a worksheet: one with a form, this module first, then the others; else any; else
// one made from the worksheet itself.
export function actionFor(wsKey, moduleKey) {
  const order = [moduleKey, ...Object.keys(MODULES).filter((k) => k !== moduleKey)].filter((k) => MODULES[k]); const hit = (test) => { for (const mk of order) { const k = Object.keys(MODULES[mk].actions).find((x) => MODULES[mk].actions[x].ws === wsKey && test(MODULES[mk].actions[x])); if (k) return getAction(k, mk); } return null; };
  return hit((a) => a.form) || hit(() => true) || { key: '~' + wsKey, module: moduleKey, title: wsKey, ws: wsKey, views: ['list'] };
}
// The action a record is opened with; without a form of its own it borrows the best one.
export function formAction(ref, wsKey, moduleKey) {
  const own = ref && getAction(ref, moduleKey); if (own && own.form) return own; const best = actionFor(wsKey, own ? own.module : moduleKey);
  return own ? { ...best, ...own, form: best.form, currency: own.currency || best.currency, badge: own.badge || best.badge } : best;
}
export const sortOf = (s) => (s ? (Array.isArray(s) ? s : [s]).map((x) => (typeof x === 'string' ? { f: x.replace(/^-/, ''), desc: x[0] === '-' } : x)) : []);

const SKIP = new Set(['heading', 'tab', 'other', 'query', 'lines', 'rich', 'file', 'place', 'none']);
export const showable = (c) => c && c.fp[0] !== '0' && mayRead(c) && !isSystem(c) && !SKIP.has(kind(c));
// One column of a list: what the module file says, the rest from the field.
export function column(schema, ref, action = {}) {
  if (ref === '@activity') return { key: '@activity', label: 'Activities', widget: 'activity' };
  const p = typeof ref === 'object' ? { ...ref, ...parseRef(ref) } : parseRef(ref); const c = field(schema, p.name); if (!c || !mayRead(c)) return null;
  const badge = p.badge || ((action.list || {}).badge || {})[p.name] || (action.badge || {})[p.name];
  const k = kind(c); const cash = p.widget === 'money' || (!p.widget && isMoney(c));
  return { ...p, key: c.id, c, kind: k, label: p.label || c.name.trim(), badge, money: cash, num: isNumber(c) && p.widget !== 'badge' };
}
export function columns(schema, action) {
  const l = action.list || {}; let refs = l.columns;
  if (!refs) { const v = schema.views[0]; const ids = (v && v.cols.length ? v.cols : schema.fields.map((c) => c.id)).filter((i) => showable(schema.byId[i])); refs = [schema.titleField.id, ...ids.filter((i) => i !== schema.titleField.id)].slice(0, 9); }
  const sums = new Set((l.sums || []).map((s) => parseRef(s).name));
  return refs.map((r) => column(schema, r, action)).filter(Boolean).map((c) => (c.c && (sums.has(c.name) || sums.has(c.c.name)) ? { ...c, sum: true } : c));
}
// Every field name an action reads, for the calls that keep only these.
export function fieldsOf(schema, action, extra = []) {
  const cols = columns(schema, action); const out = cols.filter((c) => c.c).map((c) => c.c.id); const add = (r) => { const c = r && r !== '@activity' && r !== '#' && field(schema, typeof r === 'object' && !r.f ? null : r); if (c) out.push(c.id); };
  const k = action.kanban || {}; [k.groupBy, k.title, k.amount, k.avatar, k.stars, k.tags, k.image, k.badge, k.sum, k.subtitle, k.progress && k.progress.field, k.color, action.currency].forEach(add); (k.lines || []).forEach((l) => { add(l); if (l && l.if) refsIn(l.if).forEach(add); });
  (k.ribbons || []).forEach((r) => refsIn(r.when).forEach(add)); ((action.list || {}).tones || []).forEach((r) => refsIn(r.when).forEach(add)); cols.concat((action.list || {}).buttons || [], k.lines || []).forEach((c) => refsIn([c.if, c.plain]).forEach(add)); varsIn((k.columns || {}).domain).forEach(add); extra.forEach(add);
  return [...new Set(out)];
}
export function refsIn(domain) { const out = []; const walk = (n) => { if (!n) return; if (Array.isArray(n)) { if (typeof n[0] === 'string' && n.length >= 2 && typeof n[1] === 'string') out.push(n[0]); else n.forEach(walk); } else if (typeof n === 'object') { walk(n.and); walk(n.or); } }; walk(domain); return out; }
export function measures(schema, action) {
  const list = action.measures || columns(schema, action).filter((c) => c.num).map((c) => c.name); const seen = new Set();
  return [{ key: '#', label: 'Count' }].concat(list.map((r) => { const p = parseRef(r); const c = field(schema, p.name); return c && !seen.has(c.id) && seen.add(c.id) ? { key: p.name, label: p.label || c.name, c, money: isMoney(c) || (r && r.widget === 'money'), avg: r && r.avg } : null; }).filter(Boolean));
}
// {name: label or value} of a module file -> values as the new-record window takes them
export function toValues(schema, o) {
  const out = {};
  Object.entries(o || {}).forEach(([n, v]) => { const c = field(schema, n); if (!c || c.type === 30) return; const k = kind(c); const opt = (c.options || []).find((x) => x.value === v); out[c.id] = k === 'opt' || k === 'opts' ? (opt ? JSON.stringify([opt.key]) : String(v)[0] === '[' ? v : '') : k === 'bool' ? (v ? '1' : '0') : k === 'user' && v === 'nobody' ? '[]' : k === 'user' && v === 'me' ? JSON.stringify([{ accountId: me.id, fullname: me.name, avatar: me.avatar }]) : String(v); });
  return out;
}
