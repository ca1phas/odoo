from rep import run
run([
('src/ui/Board.js', "const part = (c) => { const x = rowsOf[`${c.ws}|${c.by}`]; return x && { s: x.s, by: field(x.s, c.by), rows:", "const part = (c) => { const x = rowsOf[`${c.ws}|${c.by}`]; const by = x && field(x.s, c.by); return by && { s: x.s, by, rows:"),
('src/hap/rows.js', "export const sumOf = (c, rows) => rows.reduce((a, r) => a + num(F.unwrap(c, r[c.id])), 0);", "export const sumOf = (c, rows) => (c ? rows.reduce((a, r) => a + num(F.unwrap(c, r[c.id])), 0) : 0);"),
('src/modules/dash/timeOffDashboard.js', "const v = (r, n) => r[field(bs, n).id];", "const v = (r, n) => r[(field(bs, n) || {}).id];"),
('src/modules/dash/timeOffDashboard.js', "const g = (x, r, n) => r[field(x, n).id];", "const g = (x, r, n) => r[(field(x, n) || {}).id];"),
])
