#!/usr/bin/env node
// Turns the names in src/modules/*.js into ids: writes src/gen/map.js. Stops when a name does not exist in the app.
//   node tools/resolve.mjs [--snap <folder>] [--snap <folder of another app>] [--quiet]
// A folder holds menu.json and ws/<worksheet id>.json. With several apps, "Contacts@General Settings" picks the app when two worksheets share a name.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.removeAllListeners('warning'); process.on('warning', () => {});
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.join(here, '..'); const args = process.argv.slice(2);
const snaps = args.flatMap((a, i) => (a === '--snap' ? [args[i + 1]] : [])); if (!snaps.length) snaps.push(...(process.env.DECK_SNAP || path.join(root, 'snap')).split(':'));
const errors = []; const warnings = []; const sheets = {}; const info = {};
for (const dir of snaps) {
  const menu = JSON.parse(fs.readFileSync(path.join(dir, 'menu.json'))).filter((m) => m.type === 0);
  for (const m of menu) {
    if (sheets[m.name] && sheets[m.name] !== m.id) warnings.push(`Two worksheets are called "${m.name}": the one read first is used.`); else sheets[m.name] = m.id;
    const f = path.join(dir, 'ws', m.id + '.json'); if (fs.existsSync(f)) info[m.id] = () => { const d = JSON.parse(fs.readFileSync(f)); info[m.id] = () => d; return d; };
    if (fs.existsSync(f) && snaps.length > 1) { const app = JSON.parse(fs.readFileSync(f)).info.appName; if (app) sheets[`${m.name}@${app}`] = m.id; }
  }
}
const cache = {};
function sheet(name, where) {
  if (cache[name]) return cache[name]; const id = sheets[name];
  if (!id || !info[id]) { const near = Object.keys(sheets).filter((n) => n.toLowerCase().includes(String(name).toLowerCase().slice(0, 5))).slice(0, 8); errors.push(`${where}: no worksheet "${name}". Near: ${near.join(', ') || '-'}`); return (cache[name] = null); }
  const d = info[id](); const controls = d.info.template.controls; const byName = {}; const rank = (c) => ([22, 52, 10010].includes(c.type) ? 2 : (c.fieldPermission || '111')[0] === '0' ? 1 : 0);
  controls.forEach((c) => (byName[c.controlName] = byName[c.controlName] || []).push(c)); Object.values(byName).forEach((l) => l.sort((a, b) => rank(a) - rank(b)));
  const btns = {}; (d.btns || []).forEach((b) => { let k = b.name; for (let n = 2; btns[k]; n++) k = `${b.name}#${n}`; btns[k] = b.btnId; });
  return (cache[name] = { name, id, controls, byName, btns, f: {}, b: {} });
}
const nameById = () => Object.fromEntries(Object.entries(sheets).filter(([n]) => !n.includes('@')).map(([n, i]) => [i, n]));
const parse = (ref) => { let s = typeof ref === 'object' ? ref.f : String(ref); const b = s.lastIndexOf('|'); if (b > 0) s = s.slice(0, b); const m = s.match(/^(.*):(day|week|month|quarter|year)$/); return m ? m[1] : s; };
function field(w, ref, where) {
  if (!w || ref === undefined || ref === null || ref === '#' || ref === '@activity') return null; const name = parse(ref); const m = name.match(/^(.*)#(\d+)$/); const l = w.byName[name] || (m && w.byName[m[1]]); const c = l && l[m && !w.byName[name] ? m[2] - 1 : 0];
  if (!c) { const word = name.toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ')[0]; errors.push(`${where}: "${w.name}" has no field "${name}". Near: ${Object.keys(w.byName).filter((n) => n.toLowerCase().includes(word)).slice(0, 10).join(', ') || '-'}`); return null; }
  if ([22, 52, 10010].includes(c.type)) errors.push(`${where}: "${name}" on "${w.name}" is a heading, not a field.`);
  if (/^ZZ obsolete/.test(name)) errors.push(`${where}: "${name}" is obsolete.`);
  w.f[name] = c.controlId; return c;
}
const optionsOf = (c) => ((c.options || []).length ? c.options : (c.sourceControl || {}).options || []).filter((o) => !o.isDeleted).map((o) => o.value);
function option(w, c, label, where) { if (!c || typeof label !== 'string') return; const l = optionsOf(c); if (l.length && !l.includes(label)) errors.push(`${where}: "${c.controlName}" on "${w.name}" has no option "${label}". It has: ${l.join(' / ')}`); }
const OPS = ['=', '!=', 'in', 'not in', 'contains', 'not contains', 'set', 'not set', '>', '>=', '<', '<=', 'between'];
function domain(w, d, where, from) { // from: the worksheet whose record '$Field' speaks of
  if (!d) return; if (Array.isArray(d)) { if (typeof d[0] === 'string' && typeof d[1] === 'string' && (OPS.includes(d[1]) || d.length === 3)) { if (!OPS.includes(d[1])) errors.push(`${where}: unknown operator "${d[1]}"`); const c = field(w, d[0], where); if (c && ['=', '!=', 'in', 'not in'].includes(d[1])) [].concat(d[2]).forEach((v) => { if (typeof v !== 'string' || v[0] !== '$') option(w, c, v, where); else if (v !== '$id') { if (from) field(from, v.slice(1), where); else errors.push(`${where}: "${v}" has no record to speak of here.`); } }); } else d.forEach((x) => domain(w, x, where, from)); } else if (typeof d === 'object') { domain(w, d.and, where, from); domain(w, d.or, where, from); }
}
const target = (c) => (c && c.dataSource ? nameById()[c.dataSource] : null);
let mods = {}; const later = new Set(); const has = (ref, mk) => { const [a, b] = ref.includes('.') ? ref.split('.') : [mk, ref]; return !mods[a] ? 'module' : mods[a].actions[b] ? '' : 'action'; };
function link(ref, mk, where) { const r = ref && has(ref, mk); if (r === 'action') errors.push(`${where}: no action "${ref}"`); else if (r === 'module') later.add(ref); }
function action(mk, key, a) {
  const at = `${mk}.${key}`; const o = (r) => (r && typeof r === 'object' ? r : {}); if (a.dash) return; if (!a.ws) { errors.push(`${at}: no ws`); return; } const w = sheet(a.ws, at); if (!w) return;
  const F = (l, where) => [].concat(l === undefined ? [] : l).forEach((r) => { field(w, r, `${at} ${where}`); domain(w, o(r).if, `${at} ${where}`); domain(w, o(r).plain, `${at} ${where}`); if (o(r).badge) Object.keys(o(r).badge).forEach((k) => option(w, w.byName[parse(r)]?.[0], k, `${at} ${where} badge`)); });
  domain(w, a.domain, `${at} domain`); F(a.currency, 'currency'); F(a.active && a.active.replace(/^!/, ''), 'active'); const nw = a.newWs ? sheet(a.newWs, `${at} newWs`) : w; [].concat(a.sort || []).forEach((s) => F(String(s).replace(/^-/, ''), 'sort')); F(a.measures, 'measures'); if (a.open && a.open.to) { link(a.open.to, mk, `${at} open`); const t = mods[a.open.to.split('.')[0]]?.actions[a.open.to.split('.')[1]]; if (t) field(sheet(t.ws, at), a.open.by, `${at} open`); } else if (a.open && a.open !== 'window') F(a.open, 'open'); Object.entries(a.defaults || {}).forEach(([n, v]) => { const c = field(nw, n, `${at} defaults`); if (v !== 'me') option(nw, c, v, `${at} defaults`); });
  const badge = (b, s, where) => Object.entries(b || {}).forEach(([n, map]) => { const c = field(s, n, where); Object.keys(map).forEach((k) => option(s, c, k, where)); }); badge(a.badge, w, `${at} badge`); const B = (l) => (l || []).forEach((n) => { if (w.btns[n]) w.b[n] = w.btns[n]; else errors.push(`${at}: "${w.name}" has no button "${n}". It has: ${Object.keys(w.btns).join(', ')}`); });
  const l = a.list || {}; F(l.columns, 'list.columns'); F(l.sums, 'list.sums'); badge(l.badge, w, `${at} list.badge`); (l.tones || []).forEach((t) => domain(w, t.when, `${at} list.tones`)); B((l.buttons || []).map((b) => { domain(w, b.if, `${at} list.buttons`); return b.name || b; }));
  const k = a.kanban || {}; ['groupBy', 'title', 'amount', 'avatar', 'stars', 'tags', 'image', 'badge', 'sum', 'lines'].forEach((n) => F(k[n], 'kanban.' + n)); (k.ribbons || []).forEach((r) => domain(w, r.when, `${at} kanban.ribbons`)); const stages = (c, conf, where) => { const t = conf && target(c); if (!t) return; const s = sheet(t, at); ['sort', 'fold'].forEach((n) => field(s, conf[n], where)); domain(s, conf.domain, where, w); }; if (k.groupBy) stages(field(w, k.groupBy, at), k.columns, `${at} kanban.columns`);
  const c = a.calendar || {}; ['start', 'stop', 'title', 'color', 'allDay', 'lines'].forEach((n) => F(c[n], 'calendar.' + n)); const g = a.graph || {}; F(g.groupBy, 'graph.groupBy'); F(g.measure, 'graph.measure'); const p = a.pivot || {}; F(p.rows, 'pivot.rows'); F(p.cols, 'pivot.cols'); F(p.measures, 'pivot.measures');
  const s = a.search || {}; F(s.fields, 'search.fields'); F(s.groupBy, 'search.groupBy'); F(s.defaultGroup, 'search.defaultGroup'); const labels = []; (s.filters || []).forEach((f) => { if (f === '-') return; labels.push(f.label); if (f.date) F(f.date, `filter ${f.label}`); else domain(w, f.domain, `${at} filter "${f.label}"`); }); (s.default || []).forEach((d) => { if (!labels.includes(d.split(' / ')[0])) errors.push(`${at}: the default filter "${d}" is not among the filters.`); });
  (a.views || []).forEach((v) => { if (!['list', 'kanban', 'calendar', 'graph', 'pivot', 'cards', 'form'].includes(v)) errors.push(`${at}: unknown view "${v}"`); if (v === 'calendar' && !c.start) errors.push(`${at}: calendar needs { start }`); });
  if (a.cards) { const q = a.cards; F(q.title, 'cards.title'); F(q.lines, 'cards.lines'); F(q.avatar, 'cards.avatar'); [q.button, ...(q.counts || []), q.chart].filter(Boolean).forEach((x) => { const t = sheet(x.ws, `${at} cards`); field(t, x.by, `${at} cards`); domain(t, x.domain, `${at} cards`); field(t, x.sum, `${at} cards`); field(t, x.date, `${at} cards`); field(t, x.measure, `${at} cards`); link(x.to, mk, `${at} cards`); }); }
  const f = a.form; if (!f) return; const groups = (gs, where) => (gs || []).forEach((x) => F(Array.isArray(x) ? x : x.fields, where)); ['title', 'stars', 'image', 'tags', 'subtitle', 'highlights'].forEach((n) => F(f[n], 'form.' + n)); if (Array.isArray(f.over)) F(f.over, 'form.over'); groups(f.groups, 'form.groups');
  (f.ribbons || []).concat(f.banners || []).forEach((r) => { domain(w, r.when, `${at} form.ribbons/banners`); F(r.field, 'form.banners'); }); if (f.status) { const sc = field(w, f.status.field, `${at} form.status`); (f.status.steps || []).forEach((x) => option(w, sc, x, `${at} form.status`)); stages(sc, f.status.columns, `${at} form.status.columns`); }
  const bt = f.buttons || {}; (bt.own || []).forEach((o) => { if (o.for) B([o.for]); domain(w, o.if, `${at} form.buttons.own "${o.label}"`); link(o.to, mk, `${at} form.buttons.own "${o.label}"`); if (!o.to && !o.dash) errors.push(`${at} form.buttons.own "${o.label}": it needs to or dash.`); }); B(bt.primary); B(bt.hide); B(bt.more); B(Object.keys(bt.ask || {})); (f.stats || []).forEach((x) => { F([x.relation, x.count, x.field].filter(Boolean), `form.stats "${x.label}"`); domain(w, x.if, `${at} form.stats`); link(x.to, mk, `${at} form.stats "${x.label}"`); const t = x.ws || (x.relation && target(field(w, x.relation, at))); if (x.ws && !x.where) errors.push(`${at} form.stats "${x.label}": ws needs where.`); if (t) (x.groups || []).forEach((g) => field(sheet(t, at), g, `${at} form.stats "${x.label}" groups`)); if (t && (x.domain || x.where)) domain(sheet(t, at), x.domain || x.where, `${at} form.stats "${x.label}"`, w); });
  (f.tabs || []).forEach((t) => { const wh = `${at} form.tabs "${t.label}"`; domain(w, t.if, wh); F(t.html || t.text, wh); F(t.totals, wh); groups(t.groups, wh); const rel = t.lines || t.list; if (rel) { const rc = field(w, rel, wh); const tn = target(rc); if (rc && !tn) { errors.push(`${wh}: "${rel}" does not lead to a worksheet of the snapshots.`); return; } const ts = tn && sheet(tn, wh); if (!ts) return; (t.columns || []).forEach((x) => { const cc = field(ts, x, wh); if (cc && (cc.fieldPermission || '111')[0] === '0') warnings.push(`${wh}: "${parse(x)}" is hidden in the app; lines may come without it.`); }); [].concat(t.sums || []).forEach((x) => field(ts, x, wh)); if (t.sort) field(ts, String(t.sort).replace(/^-/, ''), wh); domain(ts, t.domain, wh, w); badge(t.badge, ts, wh); if (t.section) { const sc = field(ts, t.section.field, wh); field(ts, t.section.text, wh); ['section', 'sub', 'note'].forEach((n) => t.section[n] && option(ts, sc, t.section[n], wh)); } if (t.currency) field(ts, t.currency, wh); (t.tones || []).forEach((x) => domain(ts, x.when, wh)); } });
}
// what the engine itself reads
function engine() { const a = sheet('Activities', 'engine'); ['Summary', 'Activity Types', 'Due Date', 'Assigned To ', 'Status', 'Notes', 'About', 'Lead', 'Order', 'Invoice', 'Contact', 'Purchase Order', 'Task', 'Employee', 'Applicant', 'Maintenance Request', 'Manufacturing Order'].forEach((n) => field(a, n, 'engine')); if (a && !a.btns['Mark Done']) errors.push('engine: Activities has no button "Mark Done"'); }
// worksheets with an order of their own: groups by them follow it
const order = {}; Object.entries(info).forEach(([id, read]) => { const c = read().info.template.controls.find((x) => x.controlName === 'Sequence' && x.type === 6); if (c) order[id] = c.controlId; });
const file = path.join(root, 'src/modules'); // the index is read by eye, so that a module file with a fault is named
const idx = fs.readFileSync(path.join(file, 'index.js'), 'utf8'); const list = [...idx.matchAll(/^import\s+(\w+)\s+from\s+'\.\/([\w/-]+\.js)'/gm)];
for (const [, k, f] of list) { try { mods[k] = (await import(pathToFileURL(path.join(file, f)))).default; } catch (e) { errors.push(`${f}: ${e.message}`); } }
engine(); let n = 0;
for (const [mk, m] of Object.entries(mods)) {
  if (m.key !== mk) errors.push(`${mk}: key is "${m.key}"`); for (const [key, a] of Object.entries(m.actions)) { action(mk, key, a); n += 1; }
  const used = new Set(); (m.menus || []).forEach((x) => (x.items || [x.action]).forEach((i) => [].concat(i && i.items ? i.items : i).forEach((r) => { used.add(r); link(r, mk, `${mk} menu "${x.label}"`); }))); if (!m.hidden) { if (has(m.home, mk)) errors.push(`${mk}: home "${m.home}" is no action`); }
}
const quiet = args.includes('--quiet'); if (!quiet && later.size) console.log(`  note  named, but not there yet (the worksheet's own list is used until then): ${[...later].join(', ')}`);
if (!quiet) [...new Set(warnings)].forEach((w) => console.log('  note  ' + w));
if (errors.length) { [...new Set(errors)].forEach((e) => console.error('  ERROR ' + e)); console.error(`\n${new Set(errors).size} names are wrong: src/gen/map.js was not written.`); process.exit(1); }
const map = Object.fromEntries(Object.values(cache).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name)).map((w) => [w.name, { f: w.f, ...(Object.keys(w.b).length ? { b: w.b } : {}) }]));
fs.mkdirSync(path.join(root, 'src/gen'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/gen/map.js'), `// Made by tools/resolve.mjs. Do not change by hand.\nexport const NAMES = ${JSON.stringify(sheets)};\nexport const SEQUENCE = ${JSON.stringify(order)};\nexport const MAP = ${JSON.stringify(map, null, 0).replace(/\},"/g, '},\n"')};\n`);
console.log(`${Object.keys(mods).length} modules, ${n} actions, ${Object.keys(map).length} worksheets, ${Object.values(map).reduce((a, w) => a + Object.keys(w.f).length, 0)} fields resolved.`);
