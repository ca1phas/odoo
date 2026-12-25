from rep import run
run([
('src/ui/Form.js', "import { fill, matches } from '../hap/filter.js';", "import { fill, matches, varsIn } from '../hap/filter.js';"),
('src/ui/Form.js', "    openAction(target, { title: s.label, domain: s.where ? fill(s.where, schema, row) :", "    let full = row; // a table of related records arrives as a number: where a condition names it, its records are asked for\n    for (const c of varsIn(s.where).map((n) => field(schema, n)).filter((x) => x && kind(x) === 'rels' && linkCount(row[x.id]) && !links(row[x.id]).length)) { setOpening(s.label); const r = await related(schema.id, entry.rowId, c.id, { size: 200 }).catch(() => ({ rows: [] })); if (!alive.current) return; setOpening(''); full = { ...full, [c.id]: r.rows.map((x) => ({ sid: x.rowid })) }; }\n    openAction(target, { title: s.label, domain: s.where ? fill(s.where, schema, full) :"),
('src/modules/shared/products.js', "where: [['Product Key (Service)', '=', '$id'], ...stock]", "where: [['Product', '=', '$Variants'], ...stock]"),
])
