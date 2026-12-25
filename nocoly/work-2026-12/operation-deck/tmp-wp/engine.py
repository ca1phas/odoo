"""small engine changes for the module pos, each exact and once"""
import re
R='/tmp/claude-0/s/904649822862/scratchpad/deck/wp/'
def rep(f, pairs):
    p=R+f; s=open(p,encoding='utf-8').read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} times: {a[:90]}')
        s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s); print('ok',f,len(pairs))

# 1. a page opened from a record gets it as mem.from; a list opened by a stat button may come grouped; a module may say where to start
rep('src/App.js',[
 ("rows: o.rows, mem: o.view ? { view: o.view } : {} }); },",
  "rows: o.rows, groups: o.groups, mem: { ...(o.view ? { view: o.view } : {}), ...(o.from ? { from: o.from } : {}) } }); },"),
 ("  const last = store.get(placeKey, null); const m = MODULES[module]; if (!m) return [];\n",
  "  const last = store.get(placeKey, null); const m = MODULES[module]; if (!m) return []; const own = m.start && m.start(); // a module may begin elsewhere: the address names a till\n  if (own) return [getAction(m.home, module), getAction(own.action, module)].map((a, i) => make({ kind: 'action', module: a.module, action: a.key, title: a.title, mem: i ? { from: own.from } : {} }));\n"),
])
rep('src/ui/Screen.js',[
 ("useKept(mem, 'search', () => (entry.only ? emptySearch : initial(action)))",
  "useKept(mem, 'search', () => ({ ...(entry.only ? emptySearch : initial(action)), ...(entry.groups ? { groups: entry.groups } : {}) }))"),
])
# 2. the form: buttons of the module itself, tabs drawn by a component, stat buttons that count
rep('src/ui/Form.js',[
 ("import { offered, related, record, stages, useLoad, useSchema, write } from '../hap/rows.js';",
  "import { count, offered, related, record, stages, useLoad, useSchema, write } from '../hap/rows.js';"),
 ("import { buttonsOf, way, run, settle, create, inWindow } from '../hap/buttons.js';",
  "import { buttonsOf, way, run, settle, create, inWindow } from '../hap/buttons.js';\nimport DASH from '../modules/dash/index.js';"),
 ("  const some = (t) => (t.lines || t.list ?", "  const some = (t) => (t.part ? true : t.lines || t.list ?"),
 ("  const words = (t.html || t.text) && field(schema, t.html || t.text);\n",
  "  const words = (t.html || t.text) && field(schema, t.html || t.text); const Part = t.part && DASH[t.part]; // a component of dash/index.js, above the lines\n"),
 ("      <div className=\"dk-tab\" role=\"tabpanel\">\n",
  "      <div className=\"dk-tab\" role=\"tabpanel\">\n        {Part && <Part key={t.label + row.rowid} schema={schema} action={action} row={row} tab={t} />}\n"),
 ("const [wiz, setWiz] = useState(null);", "const [wiz, setWiz] = useState(null); const [part, setPart] = useState(null);"),
 ("  const press = async (b) => {\n    const how = way(b, schema);",
  "  const press = async (b) => {\n    if (b.own) { if (b.own.to) openAction(b.own.to, { title: b.own.title, from: { ws: schema.key, rowId: entry.rowId, title, row, ...b.own.give } }); else setPart(b.own); return; }\n    const how = way(b, schema);"),
 ("  const rank = (b) => (first.includes(b.id) ? first.indexOf(b.id) : tail.includes(b.id) ? 900 : 100);\n  const sorted = (btn.data || []).filter((b) => !hide.includes(b.id)).map(",
  "  // buttons of the module itself: { label, if, to: an action that gets the record, or dash: a small window }; `for` names the app's button it\n  // stands in for: it shows only while the app allows that one, and in its place\n  const idFor = (o) => (o.for ? buttonId(schema, o.for) : ''); const own = schema && row ? (conf.own || []).filter((o) => (!o.for || (btn.data || []).some((b) => b.id === idFor(o))) && (!o.if || matches(schema, row, o.if, me.id))).map((o) => ({ id: 'own:' + o.label, name: o.label, desc: o.desc, own: o, as: idFor(o) })) : []; const stood = idsOf((conf.own || []).map((o) => o.for).filter(Boolean));\n  const rank = (b) => { const id = b.as || b.id; return tail.includes(id) || (b.own && b.own.more) ? 900 : first.includes(id) ? first.indexOf(id) : b.own && !b.as ? -1 : 100; };\n  const sorted = own.concat((btn.data || []).filter((b) => !hide.includes(b.id) && !stood.includes(b.id))).map("),
 ("  const visible = sorted.filter((b) => !tail.includes(b.id)).slice(", "  const visible = sorted.filter((b) => rank(b) < 900).slice("),
 ("i === 0 && (first.includes(b.id) || !first.length) ? 'primary'", "i === 0 && (b.own || first.includes(b.id) || !first.length) ? 'primary'"),
 ("  const stats = schema && row ? (form.stats || []).map((s) => {\n    if (s.if && !matches(schema, row, s.if, me.id)) return null; const what",
  "  // a stat button without a relation may say how many there are: { ws, where, tally: true }\n  const counted = schema && row ? (form.stats || []).filter((s) => s.tally && (!s.if || matches(schema, row, s.if, me.id))) : []; const tally = useLoad(async () => Object.fromEntries(await Promise.all(counted.map(async (s) => [s.label, await count({ ws: s.ws, domain: fill(s.where, schema, row) }).catch(() => 0)]))), [entry.rowId, counted.map((s) => s.label)], { on: counted.length > 0 });\n  const stats = schema && row ? (form.stats || []).map((s) => {\n    if (s.if && !matches(schema, row, s.if, me.id)) return null; if (s.tally) { const n = (tally.data || {})[s.label]; return { ...s, n: n || 0, show: n === undefined ? '' : String(n) }; } const what"),
 ("...fill(s.domain || [], schema, row)], only: true, values:", "...fill(s.domain || [], schema, row)], only: true, groups: s.groups, values:"),
 ("      {wiz && <Wizard", "      {part && DASH[part.dash] && React.createElement(DASH[part.dash], { schema, row, title, conf: part, onClose: () => setPart(null) })}\n      {wiz && <Wizard"),
])
# 3. names in these places are checked too
rep('tools/resolve.mjs',[
 ("  const bt = f.buttons || {}; B(bt.primary);", "  const bt = f.buttons || {}; (bt.own || []).forEach((o) => { if (o.for) B([o.for]); domain(w, o.if, `${at} form.buttons.own \"${o.label}\"`); link(o.to, mk, `${at} form.buttons.own \"${o.label}\"`); if (!o.to && !o.dash) errors.push(`${at} form.buttons.own \"${o.label}\": it needs to or dash.`); }); B(bt.primary);"),
 ("if (x.ws && !x.where) errors.push(`${at} form.stats \"${x.label}\": ws needs where.`);", "if (x.ws && !x.where) errors.push(`${at} form.stats \"${x.label}\": ws needs where.`); if (t) (x.groups || []).forEach((g) => field(sheet(t, at), g, `${at} form.stats \"${x.label}\" groups`));"),
])
rep('src/engine/targets.js',[
 ("{ key: 'pos', name: 'Point of Sale', to: { view: 'Point of Sale', page: ['6ae057d18b55cec05722b722', '6aebdcdffe0c0b51fb913b7f'] } }", "{ key: 'pos', name: 'Point of Sale', to: { module: 'pos' } }"),
])
