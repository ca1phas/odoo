from rep import run
K='src/ui/Kanban.js'; F='src/ui/Form.js'; R='src/hap/rows.js'; N='src/ui/NavBar.js'; T='tools/resolve.mjs'; C='src/ui/Cell.js'; A='src/engine/actions.js'; M='src/modules/manufacturing.js'
run([
('src/modules/index.js', "import contacts from './contacts.js';\n\nexport const MODULES = { crm, sales, purchase, inventory, invoicing, expenses, employees, timeoff, recruitment, project, contacts, common };", "import contacts from './contacts.js';\nimport manufacturing from './manufacturing.js';\nimport repairs from './repairs.js';\nimport maintenance from './maintenance.js';\nimport fleet from './fleet.js';\n\nexport const MODULES = { crm, sales, purchase, inventory, manufacturing, repairs, maintenance, fleet, invoicing, expenses, employees, timeoff, recruitment, project, contacts, common };"),
('src/modules/dash/index.js', "import jobCards from './jobCards.js';\n", "import jobCards from './jobCards.js';\nimport manufacturingOverview from './manufacturing.js';\n"),
('src/modules/dash/index.js', "jobCards, myExpenses,", "jobCards, manufacturingOverview, myExpenses,"),
# ---- not money: an odometer, a share in per cent, hours
('src/hap/format.js', "const NOT_MONEY = /(count|quantity|qty|number|days|hours|rate|percent|weight|volume|score|duration|key|lines)/i;", "const NOT_MONEY = /(count|quantity|qty|number|days|hours|time|rate|percent|share|%|weight|volume|odometer|score|duration|key|lines)/i;"),
# ---- a board shows what has no stage first, as Odoo does
(K, "    return base.map((b) => ({ ...b, rows: (by[b.key] || {}).rows || [] })).concat(got.filter((x) => !known.has(x.key)));", "    return noneFirst(base.map((b) => ({ ...b, rows: (by[b.key] || {}).rows || [] })).concat(got.filter((x) => !known.has(x.key))));"),
(K, "    if (!base) return got; const by =", "    if (!base) return noneFirst(got); const by ="),
(K, "const BAR = [['planned',", "const noneFirst = (l) => l.slice().sort((a, b) => (b.key === '') - (a.key === '')); // as in Odoo\nconst BAR = [['planned',"),
# ---- activities of maintenance requests
(R, "Applicants: 'Applicant' };", "Applicants: 'Applicant', 'Maintenance Requests': 'Maintenance Request' };"),
(N, "['Applicant', 'Applicant']];", "['Applicant', 'Applicant'], ['Maintenance Request', 'Maintenance Request']];"),
('src/modules/common.js', "'Employee', 'Applicant'];", "'Employee', 'Applicant', 'Maintenance Request'];"),
(T, "'Employee', 'Applicant'].forEach(", "'Employee', 'Applicant', 'Maintenance Request'].forEach("),
# ---- a tab and a stat button may name a value of the record in their condition
(F, "  const rows = data.data.rows.filter((r) => !tab.domain || matches(s, r, tab.domain, me.id)).slice()", "  const only = fill(tab.domain, schema, row); const rows = data.data.rows.filter((r) => !only || matches(s, r, only, me.id)).slice()"),
(F, "...(s.domain || [])], only: true,", "...fill(s.domain || [], schema, row)], only: true,"),
(T, "domain(ts, t.domain, wh);", "domain(ts, t.domain, wh, w);"),
# ---- a date in words, or plain where the document is finished
(C, "    if (w === 'remaining') {", "    if (w === 'remaining' && !(col.plain && matches(schema, row, col.plain, me.id))) {"),
(C, "    if (w === 'date') return", "    if (w === 'date' || w === 'remaining') return"),
(C, "import { field, mayWrite } from '../hap/schema.js';", "import { field, mayWrite } from '../hap/schema.js';\nimport { matches } from '../hap/filter.js';\nimport { me } from '../hap/api.js';"),
(A, "cols.concat((action.list || {}).buttons || []).forEach((c) => refsIn(c.if).forEach(add));", "cols.concat((action.list || {}).buttons || [], k.lines || []).forEach((c) => refsIn([c.if, c.plain]).forEach(add));"),
(T, "if (o(r).if) domain(w, o(r).if, `${at} ${where}`);", "domain(w, o(r).if, `${at} ${where}`); domain(w, o(r).plain, `${at} ${where}`);"),
# ---- manufacturing: Odoo's tab By-Products, the start of a finished order as a date, room for the reference
(M, "const undone = [['State', 'in', ['Draft', 'Confirmed', 'In Progress', 'To Close']]];", "const undone = [['State', 'in', ['Draft', 'Confirmed', 'In Progress', 'To Close']]]; const over = [['State', 'in', ['Done', 'Cancelled']]];"),
(M, "columns: [{ f: 'Reference', width: 132 }, { f: 'Start', widget: 'remaining', optional: 'show', if: undone },", "columns: ['Reference', { f: 'Start', widget: 'remaining', optional: 'show', plain: over },"),
(M, "'Reference', { f: 'Start', widget: 'remaining', icon: 'clock', if: undone }, { f: 'MO Readiness', if: going }],", "'Reference', { f: 'Start', widget: 'remaining', icon: 'clock', plain: over }, { f: 'MO Readiness', if: going }],"),
(M, "{ label: 'Finished Products', list: 'Finished Products', columns:", "{ label: 'By-Products', list: 'Finished Products', count: false, domain: [['Product', '!=', '$Product']], columns:"),
(M, "empty: 'The product and its by-products stand here once the order is confirmed.' },", "empty: 'No by-product. They stand here once the order is confirmed.' },"),
])
