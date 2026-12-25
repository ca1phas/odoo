from rep import run
L='src/ui/List.js'; F='src/ui/Form.js'; C='src/styles/odoo.css'; R='src/ui/Report.js'; T='tools/resolve.mjs'; I='src/modules/inventory.js'; V='src/modules/invoicing.js'
run([
# ---- lists: texts share the free room by weight, a header is never clipped, units and numbers of documents stay small
(L, "import { Drop, Item, cx, Bone, isPhone } from './kit.js';", "import { Drop, Item, cx, Bone, isPhone, useWidth } from './kit.js';"),
(L, "// Room for each kind of value; texts share what is left. The table scrolls only when even the least does not fit.\n", "// Room for each kind of value and for a few short things; texts share what is left. The table scrolls only when even the\n// least does not fit. In pixels: a table that gets percentages gives every text the same room.\n"),
(L, "export function widths(cols, phone) {", "const SMALL = { unit: 96, uom: 96, currency: 104, number: 150, reference: 150, code: 120 };\nexport function widths(cols, phone, W, press) {"),
(L, "if (c.width) return { px: c.width };", "if (c.width) return { px: Math.max(c.width, least(c)) };"),
(L, "const k = c.money ? 'money' : c.kind; if (k === 'opt')", "const k = c.money ? 'money' : c.kind; if (!c.num && SMALL[c.label.toLowerCase()]) return { px: SMALL[c.label.toLowerCase()] }; if (k === 'opt')"),
(L, "return { min: Math.max(i === 0 ? 170 : 130, least(c)), share: i === 0 ? 1.7 : k === 'rel' || k === 'text' ? 1.2 : 1 }; });", "return { min: Math.max(i === 0 ? 190 : 130, least(c)), share: i === 0 ? 2 : k === 'rel' || k === 'text' ? 1.2 : 1 }; });"),
(L, "  return { list, min: list.reduce((a, x) => a + (x.px || x.min), 0) + 40 + 36 };", "  const min = list.reduce((a, x) => a + (x.px || x.min), 0) + 76 + press; const free = Math.max(0, W - 18 - min); const shares = list.reduce((a, x) => a + (x.share || 0), 0); // 18: the scroll bar\n  return { min, px: list.map((x) => x.px || Math.floor(x.min + (free * x.share) / shares)) };"),
(L, "  const room = widths(cols, phone); const press = PRESS((action.list || {}).buttons); const shares = room ? room.list.reduce((a, x) => a + (x.share || 0), 0) : 0; const fixed = room ? room.list.reduce((a, x) => a + (x.px || 0), 0) + 76 + (rowButtons ? press : 0) : 0;", "  const W = useWidth(); const press = rowButtons ? PRESS((action.list || {}).buttons) : 0; const room = widths(cols, phone, W, press);"),
(L, "style={room ? { minWidth: room.min + (rowButtons ? press : 0) } : undefined}>", "style={room ? { minWidth: room.min } : undefined}>"),
(L, "{room.list.map((x, i) => <col key={cols[i].key} style={{ width: x.px || `calc((100% - ${fixed}px) * ${(x.share / shares).toFixed(4)})` }} />)}", "{room.px.map((x, i) => <col key={cols[i].key} style={{ width: x }} />)}"),
# ---- line tables: tones, as lists have them (totals of a report are bold)
(F, "need: columns(target.data, pseudo).filter((x) => x.c).flatMap((x) => [x.c.id, ...refsIn(x.if).map((f) => (field(target.data, f) || {}).id)]).filter(Boolean) })", "need: columns(target.data, pseudo).filter((x) => x.c).map((x) => x.c.id).concat([...pseudo.list.columns || [], ...(tab.tones || [])].flatMap((x) => refsIn(x.if || x.when)).map((f) => (field(target.data, f) || {}).id)).filter(Boolean) })"),
(F, "return <tr key={r.rowid} className={cx(tab.list && 'dk-row')} onClick=", "return <tr key={r.rowid} className={cx(tab.list && 'dk-row', ...(tab.tones || []).filter((t) => matches(s, r, t.when, me.id)).map((t) => 't-' + t.tone))} onClick="),
(V, "statement: { label: 'Report', lines: 'Lines', ...line, columns: ['Name', M('Balance')] },", "statement: { label: 'Report', lines: 'Lines', ...line, columns: ['Name', M('Balance')], tones: [{ when: [['Account', 'not set']], tone: 'bold' }] },"),
(T, "if (t.currency) field(ts, t.currency, wh); } });", "if (t.currency) field(ts, t.currency, wh); (t.tones || []).forEach((x) => domain(ts, x.when, wh)); } });"),
# ---- a form without buttons and stages has no empty strip above it
(F, "<div className=\"dk-acts\">{busy ?", "<div className={cx('dk-acts', btn.first && 'wait')}>{busy ?"),
(C, ".dk-row.t-muted td, .dk-row.t-muted td.first { color: var(--muted); } .dk-row.t-danger td { color: #c22a39; } .dk-row.t-warning td { color: #9a6700; } .dk-row.t-info td { color: #0b7285; } .dk-row.t-success td { color: #1c7c34; } .dk-row.t-bold td, .dk-list td.b { font-weight: 600; }", ".dk-list tr.t-muted td, .dk-list tr.t-muted td.first { color: var(--muted); } .dk-list tr.t-danger td { color: #c22a39; } .dk-list tr.t-warning td { color: #9a6700; } .dk-list tr.t-info td { color: #0b7285; } .dk-list tr.t-success td { color: #1c7c34; } .dk-list tr.t-bold td, .dk-list td.b { font-weight: 600; }"),
(C, ".dk-steps { display: flex; margin-left: auto; max-width: 100%; overflow: hidden; }", ".dk-acts:empty:not(.wait) { min-height: 0; } .dk-statusbar:not(:has(.dk-steps)):has(> .dk-acts:empty:not(.wait)) { padding-bottom: 0; }\n.dk-steps { display: flex; margin-left: auto; max-width: 100%; overflow: hidden; }"),
(C, ".dk-bar b { font-weight: 600; white-space: nowrap; color: var(--head); }", ".dk-bar b { font-weight: 600; white-space: nowrap; color: var(--head); } .dk-col > .dk-bar { position: sticky; top: 50px; z-index: 3; background: var(--page); }"),
(C, ".dk-under { display: flex; flex-wrap: wrap; gap: 24px; justify-content: space-between; margin-top: 18px; }", ".dk-under { display: flex; flex-wrap: wrap; gap: 24px; justify-content: space-between; margin-top: 18px; } .dk-under + .dk-groups { margin-top: 14px; }"),
# ---- the last label under a graph was cut
(R, "const B = bare ? 18 : skew ? 74 : 28;", "const B = bare ? 18 : skew ? 80 : 28;"),
(R, "{skew && x.length > 18 ? x.slice(0, 17) + '…' : x}", "{skew && x.length > 16 ? x.slice(0, 15) + '…' : x}"),
(I, "columns: [{ f: 'Reference', width: 132 },", "columns: ['Reference',"),
(I, "list: { columns: [{ f: 'Reference', width: 130 },", "list: { columns: ['Reference',"),
])
