from rep import run
run([
# ---- Calendar: a colour by the place of the option or of the record in its own order; a new record of another worksheet
('src/ui/Calendar.js', "import { searchAll, useLoad } from '../hap/rows.js';", "import { placeOf, searchAll, useLoad } from '../hap/rows.js';"),
('src/ui/Calendar.js', "const colorOf = (s) => COLORS[[...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];", "const colorOf = (c, key) => { const n = c && key ? placeOf(c, key) : -1; return COLORS[(n >= 0 ? n : [...String(key || '')].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7)) % COLORS.length]; }; // by its place in the list; people and what has no order by their id"),
('src/ui/Calendar.js', "searchAll({ ws: schema.id, domain: [...domain, ...range], q, fields:", "searchAll({ ws: schema.id, domain: [...domain, ...range], q, groups: cfg.color && [cfg.color], fields:"),
('src/ui/Calendar.js', "const titleC = field(schema, cfg.title || schema.titleField.id);", "const titleC = field(schema, cfg.title || schema.titleField.id) || schema.titleField;"),
('src/ui/Calendar.js', "g, color: colorOf(g.key), title:", "g, color: colorOf(colorC, g.key), title:"),
# ---- List: `if` on columns and buttons
('src/ui/List.js', "const PRESS = (names) => (names || []).reduce((a, n) => a + n.length * 7.6 + 26, 18);", "const PRESS = (list) => (list || []).reduce((a, b) => a + (b.name || b).length * 7.6 + 26, 18);"),
('src/ui/List.js', ": <Cell col={c} row={r} schema={schema} action={action} list onStar={onStar && ((f, n) => onStar(r, f, n))} />}</td>)}", ": (!c.if || matches(schema, r, c.if, me.id)) && <Cell col={c} row={r} schema={schema} action={action} list onStar={onStar && ((f, n) => onStar(r, f, n))} />}</td>)}"),
# ---- Form: stages of this record, stars, picture, nothing of what the user may not read
('src/ui/Form.js', "import { related, record, searchAll, useLoad, useSchema, write } from '../hap/rows.js';\nimport { matches } from '../hap/filter.js';\nimport { choices, files, has, isOn, kind, links, linkCount, money, number, num, strip, text, unwrap } from '../hap/format.js';", "import { offered, related, record, stages, useLoad, useSchema, write } from '../hap/rows.js';\nimport { fill, matches } from '../hap/filter.js';\nimport { choices, files, has, kind, links, linkCount, money, number, num, picture, starCell, starsOf, strip, text, unwrap } from '../hap/format.js';"),
('src/ui/Form.js', "import { getAction, actionFor, formAction, column, columns, showable, toValues, MONEY_HOME } from '../engine/actions.js';", "import { getAction, actionFor, formAction, column, columns, refsIn, showable, toValues, MONEY_HOME } from '../engine/actions.js';"),
('src/ui/Form.js', """  const st = useLoad(async () => {
    if (k !== 'rel') return null;
    const s = await getSchema(c.to); const col = conf.columns || {};
    const r = await searchAll({ ws: c.to, sort: [{ f: col.sort || s.titleField.id }], fields: [col.sort, col.fold].filter(Boolean), cap: 200 });
    const f = col.fold && field(s, col.fold);
    return r.rows.map((x) => ({ key: x.rowid, label: text(s.titleField, x[s.titleField.id]), fold: f ? isOn(x[f.id]) : false }));
  }, [c && c.to], { on: !!c });
  if (!c) return null;""", """  const col = (conf && conf.columns) || {}; // the stages this record may stand in
  const st = useLoad(async () => { if (k !== 'rel') return null; const [list, own] = await Promise.all([stages(c, col), offered(c, col, schema, row)]); return own ? list.filter((s) => own.has(s.key)) : list; }, [c && c.to, fill(col.domain, schema, row)], { on: !!c });
  if (!c) return null;"""),
('src/ui/Form.js', "need: columns(target.data, pseudo).filter((x) => x.c).map((x) => x.c.id) })", "need: columns(target.data, pseudo).filter((x) => x.c).flatMap((x) => [x.c.id, ...refsIn(x.if).map((f) => (field(target.data, f) || {}).id)]).filter(Boolean) })"),
('src/ui/Form.js', "{cols.map((x) => <td key={x.key} className={cx(x.num && 'num', 'k-' + x.kind)}>{x.money &&", "{cols.map((x) => <td key={x.key} className={cx(x.num && 'num', 'k-' + x.kind)}>{x.if && !matches(s, r, x.if, me.id) ? null : x.money &&"),
('src/ui/Form.js', "  const list = tabs.filter((t) => (!t.if || matches(schema, row, t.if, me.id)) && (!(t.lines || t.list) || field(schema, t.lines || t.list)));", "  // a tab without anything this user may read is no tab\n  const some = (t) => (t.lines || t.list ? !!field(schema, t.lines || t.list) : [t.html, t.text, ...(t.totals || []), ...(t.groups || []).flatMap((g) => (Array.isArray(g) ? g : g.fields))].some((r) => r && field(schema, r)));\n  const list = tabs.filter((t) => (!t.if || matches(schema, row, t.if, me.id)) && some(t));"),
('src/ui/Form.js', "domain: s.where ? JSON.parse(JSON.stringify(s.where).replace(/\\$id/g, entry.rowId)) :", "domain: s.where ? fill(s.where, schema, row) :"),
('src/ui/Form.js', "const star = schema && form.stars && field(schema, form.stars);", "const star = schema && form.stars && field(schema, form.stars); const rate = star && row && starsOf(star, unwrap(star, row[star.id]));"),
('src/ui/Form.js', "const pic = picC && row && files(row[picC.id])[0];", "const pic = picC && row && picture(picC, row[picC.id]);"),
('src/ui/Form.js', "const onStar = async (n) => { setFresh({ ...row, [star.id]: String(n) }); try { await write(schema.id, row.rowid, [{ controlId: star.id, type: star.type, value: String(n) }]); }", "const onStar = async (n) => { const cell = starCell(star, n); setFresh({ ...row, [star.id]: cell.value }); try { await write(schema.id, row.rowid, [cell]); }"),
('src/ui/Form.js', "{form.image && (pic && pic.thumb ? <img className=\"dk-pic\" src={pic.thumb} alt=\"\" /> : <span className=\"dk-pic none\">{form.person ? <Avatar person={{ name: title }} size={90} /> : <Icon name=\"box\" size={40} />}</span>)}", "{form.image && (form.person ? <span className=\"dk-pic none\"><Avatar key={pic} person={{ name: title, avatar: pic }} size={90} /></span> : pic ? <img className=\"dk-pic\" src={pic} alt=\"\" /> : <span className=\"dk-pic none\"><Icon name=\"box\" size={40} /></span>)}"),
('src/ui/Form.js', "{star && <Stars value={row[star.id]} max={Number(form.maxStars || star.max) || 1} size={22}", "{star && <Stars value={rate.value} max={Number(form.maxStars) || rate.max || 1} size={22}"),
])
