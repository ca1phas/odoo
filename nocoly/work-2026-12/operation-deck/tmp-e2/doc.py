p='/tmp/claude-0/s/904649822862/scratchpad/deck/ENGINE.md'; t=open(p,encoding='utf-8').read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
r("ops `= != in, not in, contains, not contains, set, not set, > >= < <=, between`; values: option labels, record names, `'me'`, `'today-7'`, `'month'`, `'year-1'`, true/false.",
  "ops `= != in, not in, contains, not contains, set, not set, > >= < <=, between`; values: option labels, record names, `'me'`, `'today-7'`, `'month'`, `'year-1'`, true/false. In `columns.domain` and in `where` of a stat button also `'$Field'` (what the record holds there) and `'$id'` (the record).")
r("active:'Active' /* hides archived, adds the filter */,", "active:'Active' | '!Archived' /* hides archived, adds the filter */,")
r("defaults:{Field:'Label'} /* for New */, create:false, newLabel, open:'window' | 'Relation' | ['A','B'], empty:'…' | {title,help},",
  "defaults:{Field:'Label' | 'me'} /* for New */, newWs:'Tasks' /* New makes a record of another worksheet */, create:false, newLabel, open:'window' | 'Relation' | ['A','B'] | {to:'project.projectTasks', by:'Project'} /* a list; the card keeps a menu with Settings */, empty:'…' | {title,help},")
r("list:{ columns:[{f, optional:'show'|'hide', width}], sums, badge, tones:[{when:domain, tone:'muted|danger|warning|info|success|bold'}], buttons:['Mark Done'] },",
  "list:{ columns:[{f, optional:'show'|'hide', width, if}], sums, badge, tones:[{when:domain, tone:'muted|danger|warning|info|success|bold'}], buttons:['Mark Done', {name,if}] },")
r("kanban:{ groupBy, columns:{sort,fold} /* fields of the stage worksheet */, drag:true /* only a stage people change by hand */, title, amount, amountRight, zero, lines, tags, stars, badge, avatar, image, person,",
  "kanban:{ groupBy, columns:{sort,fold,domain} /* of the stage worksheet */, drag:true /* only a stage people change by hand */, title, amount, amountRight, zero, lines, tags, stars /* a rating, or a drop-down whose options stand in order */, badge, avatar, image /* attachment or person */, person,")
r("cards:{ title, avatar, lines, button:", "cards:{ title, avatar, lines:[{f,label,showLabel,if}], button:")
r("status:{field, steps:[labels] | columns:{sort,fold}, click:true}", "status:{field, steps:[labels] | columns:{sort,fold,domain}, click:true}")
r("stats:[{label,icon,relation,count|field,to,domain,where /* '$id' */,if,always,asList}]", "stats:[{label,icon,relation,count|field,to,domain,where,if,always,asList} | {label,ws,where,to} /* no relation needed */]")
r("Widgets: money num percent progress remaining date badge text tag count links short.", "Widgets: money num percent progress remaining date badge text tag count links short stars. Numbers show two decimals, more only where they are not zero.")
r("## Adding a module", """**Stages by record.** `columns: { sort:'Sequence', fold:'Folded', domain:[['Projects','=','$Project']] }`, the same object for board and status bar, with the condition of the app's own picker. The status bar offers these stages only. A board shows them where the page is about one project (opened from it), else the stages in use, as in Odoo; a dragged card dims foreign columns and is refused there. Used by crm (team), project, recruitment (job).

## Adding a module""")
r("`node tools/check.mjs [--module k] [--action a] [--port 3000 | dist] [--daemon 9329]`", "`node tools/check.mjs [--module k] [--action a] [--no-form] [--shots f] [--port 3000] [--daemon 9329]` (without a port it serves dist/bundle.js)")
r("Direct writes: stage (drag, status bar) and stars.", "Direct writes: stage (drag, status bar) and stars. A field the user may not read (HAP says so with the worksheet) does not exist for the page: `field()` gives nothing, so no label, column, tab, stat button, filter, group, measure or custom filter names it.")
r("- Not tested with a restricted role: only with an administrator, and with refused worksheets simulated.", "- Not tested with a restricted role: only with an administrator, with refused worksheets and refused fields simulated.")
open(p,'w',encoding='utf-8').write(t); print(len(t))
