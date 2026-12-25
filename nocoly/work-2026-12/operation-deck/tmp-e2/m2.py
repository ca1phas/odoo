from rep import run
C='src/modules/crm.js'
run([
(C, "const lead = {\n", "// the stages offered, as in the app's own form: the general ones and those of the lead's own team\nconst STAGES = { sort: 'Sequence', fold: 'Folded in Pipeline', domain: [{ or: [['Sales Teams', 'not set'], ['Sales Teams', '=', '$Sales Team']] }] };\nconst lead = {\n"),
(C, "groupBy: 'Stage', columns: { sort: 'Sequence', fold: 'Folded in Pipeline' }, title: 'Opportunity',", "groupBy: 'Stage', columns: STAGES, title: 'Opportunity',"),
(C, "status: { field: 'Stage', columns: { sort: 'Sequence', fold: 'Folded in Pipeline' }, click: true },", "status: { field: 'Stage', columns: STAGES, click: true },"),
])
