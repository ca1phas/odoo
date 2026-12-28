# Operation Deck: the engine (25 December 2026)

Icons named here (`icon:`) are the names in `src/ui/symbols.js`. A module has no colour of its own.
One view plug-in, `nocoly/deck` (React 18, own CSS). A module is one configuration file; the engine draws the rest.
Module of a view: its setting `module`, else the view's name ("Time Off"), else the launcher. Works as a view on any worksheet.
Ready: 16 modules, 294 actions with the shared ones: crm, sales, pos, purchase, inventory, manufacturing, repairs, maintenance, fleet, invoicing, expenses, employees, timeoff, recruitment, project, contacts.

## A module file: `src/modules/<key>.js`
Names are the app's field, option, button and worksheet names. A **field** is `'Name'`, `'Name#2'` (second of that name), `'Name|Label'`, `'Date:month'` (day week month quarter year), or `{ f:'Name', label, widget, if:[domain], … }`; with `widget:'remaining'` also `plain:[domain]`: a plain date where the document is finished. `'@activity'` is the activity clock, `'#'` the count.
A **domain** is `[['Field', op, value], …]` (all of them) with `{or:[…]}` / `{and:[…]}`; ops `= != in, not in, contains, not contains, set, not set, > >= < <=, between`; values: option labels, record names, `'me'`, `'today-7'`, `'month'`, `'year-1'`, true/false. In `columns.domain`, in a tab's `domain` and in `domain` / `where` of a stat button also `'$Field'` (what the record holds there) and `'$id'` (the record).
```js
export default { key, name, home:'action', color /* launcher picture */, bar /* top bar, else Odoo purple */,
 menus:[ {label, items:['action','other.action', {label:'Heading', items:[…]}]}, {label, action:'x'} ],
 actions:{ x:{ title, menu /* shorter label */, ws:'Worksheet', domain, active:'Active' | '!Archived' /* hides archived, adds the filter */,
  views:['list','kanban','calendar','graph','pivot','cards'], sort:'-Date' | […], currency:'field with the symbol', badge:{Field:{Option:'info|success|warning|danger|muted|primary'}},
  measures:['Total',{f,avg:true}], defaults:{Field:'Label' | 'me'} /* for New */, newWs:'Tasks' /* New makes a record of another worksheet */, create:false, newLabel, open:'window' | 'Relation' | ['A','B'] | {to:'project.projectTasks', by:'Project'} /* the card opens a list and keeps a menu with Settings; a line opens the record */, empty:'…' | {title,help},
  list:{ columns:[{f, optional:'show'|'hide', width, if}], sums, badge, tones:[{when:domain, tone:'muted|danger|warning|info|success|bold'}], buttons:['Mark Done', {name,if}] },
  kanban:{ groupBy, columns:{sort,fold,domain} /* of the stage worksheet */, drag:true /* only a stage people change by hand */, title, amount, amountRight, zero, lines, tags, stars /* a rating, or a drop-down whose options stand in order */, badge, avatar, image /* attachment or person */, person, activity:true, sum, ribbons:[{label,tone,when}], quickCreate:false },
  calendar:{ start, stop, title, color, allDay, mode:'month|week|day', lines }, graph:{ type:'bar|line|pie', groupBy:[1..2], measure, stacked, order:'desc' }, pivot:{ rows, cols, measures },
  cards:{ title, avatar, lines:[{f,label,showLabel,if}], button:{label,ws,by,domain,to}, counts:[{label,ws,by /* relation to the card */,domain,sum,to,tone,main}], chart:{label,ws,by,date,interval,measure,domain,type} },
  search:{ fields, filters:[{label,domain}|{label,date:'Field'}|'-'], groupBy, default:['label'], defaultGroup },
  form:{ title:'F'|['F','fallback'], over, subtitle, tags, stars, image, person, highlights, status:{field, steps:[labels] | columns:{sort,fold,domain}, click:true}, buttons:{primary,more,hide,own,ask:{'Invoice':'question the app does not ask'}} /* 'Won#2' */,
   ribbons, banners:[{when,field,text,tone}], stats:[{label,icon,relation,count|field,to,domain,where,if,always,asList} | {label,ws,where,to} /* no relation needed */], groups:[[fields],{title,fields}],
   tabs:[{label, if, lines|list:'Relation', columns, sums, sort, domain, tones, section:{field,section,sub,note,text}, totals, html|text, groups, empty, parentCurrency:false}], chatter:false },
  dash:'name' /* a component of src/modules/dash/index.js instead of views */ } } }
```
Widgets: money num percent progress remaining date badge text tag count links short stars. Numbers show two decimals, more only where they are not zero. A number called amount, total, cost, value … shows as RM unless its name says otherwise (`NOT_MONEY` in format.js); `widget:'num'` or `'money'` decides. A list column's `width` is its least width; texts share the free room, the first one most; *Unit*, *Number*, *Reference*, *Code* stay narrow. What is left out comes from the worksheet: columns of its first view, an automatic form (only filled fields), option colours, the record's own buttons. `form` may be missing when another action of the worksheet has one. Shared parts: `src/modules/shared/`, `common.js` (`'common.activityTypes'`). Hand-written pages: `dash/parts.js` (the frame with the real search, several worksheets read at once), `dash/strip.js` (counters above an ordinary list).

**Stages by record.** `columns: { sort:'Sequence', fold:'Folded', domain:[['Projects','=','$Project']] }`, the same object for board and status bar, with the condition of the app's own picker. The status bar offers these stages only. A board shows them where the page is about one project (opened from it), else the stages in use, as in Odoo; a dragged card dims foreign columns and is refused there. What has no stage stands first (*None*), nothing is dropped on it. Used by crm and maintenance (team), project, recruitment (job). `'$Relation'` of a long table arrives as a number: a stat button asks for its records, the board does not.

## Adding a module
1. Write the file; share pieces with plain JS (`{...order, domain}`; see `sales.js`). 2. Import it in `src/modules/index.js`; its tile and setting value exist already. 3. `node tools/resolve.mjs` until no name is wrong. 4. `node tools/check.mjs --module <key> --port 3000`, then look at the pictures (`--shots <folder>`).

## Commands (in `nocoly/deck`, first `npm install`)
`node tools/resolve.mjs [--snap <folder>]…` names → `src/gen/map.js`, stops at a wrong name · `npx mdye-cli start` debug server (port 3000 upwards; view › Configure View › Development › Try it: `http://localhost:3000/bundle.js`, Loading) · `npx mdye-cli build` · `node tools/check.mjs [--module k] [--action a] [--no-form] [--shots f] [--port 3000] [--daemon 9329]` (without a port it serves dist/bundle.js) · `npx mdye-cli push -m "…"` (main session only). The setting is declared (`.config/params-config.json` is its copy); a view stores it in `advancedSetting.plugin_map` = `{"module":["sales"]}`.

## How it treats the app's rules
New and Edit open HAP's window (`defaultFormData` fills in stage or relation). Buttons: only those `getWorksheetBtns` allows now; run at once or after their question; a wizard only when every field is plain and no live rule or outside default touches it (16 buttons of the app); a linked record through the new-record window; all others, and whatever is called *Send*, in the record window, where the page opens the button. Direct writes: stage (drag, status bar) and stars. A field the user may not read (HAP says so with the worksheet) does not exist for the page: `field()` gives nothing, so no label, column, tab, stat button, filter, group, measure or custom filter names it.

## Limits
- Groups, charts and pivots read all matching rows in the page, at most 4,000, and say so. A graph has two groups, a pivot two column levels.
- The normal listing omits fields no view shows. They are fetched by record id in a second request (the picker's mode), only for rows the first one returned: 0.5-1 s more the first time.
- **Typed words** (a word for the whole list, or "Search Customer for: …"): HAP's own word search looks at the first five words only. `narrow` in `rows.js` looks for the words after them among the records that these five bring, so every word counts. All words must stand somewhere in the record, in any order, also as part of a word, a number or a barcode. A search by a linked record takes up to 4,000 of them (200 until 26 December 2026: "Search Customer for: Sdn" showed 70 of 211 quotations).
- Sums mix no currencies: a list foot shows "—"; use the (MYR) field for reports. Group by a relation follows its worksheet's *Sequence*.
- Not there: activity and cohort views, inline editing, export, writing notes in the page (*Log note* opens the window), column resizing, browser Back. The discussion shows only while page and plug-in share an address. Labels are English whatever the user's language.
- Tested with seven roles on 25 December 2026 (*Select Role*): `worksheets/44-role-plan.md` › 8. A role gets boards and grouped tables as groups, so `rows.js` asks the same view for plain records (`getType 7`), and a list closed to the role is not offered.

## When the app is split
- No app id in code or map: each worksheet's app comes with its schema (`schema.app`) and goes into every call and window. Worksheet ids stay the keys, so a moved worksheet needs nothing.
- `resolve.mjs` takes several snapshots (`--snap a --snap b` or `DECK_SNAP=a:b`); the first wins on equal names, `'Contacts@General Settings'` picks one.
- Tiles: only `src/engine/targets.js` knows where one leads: `{module}`, `{view}`, `{page:[worksheet, view]}` (needs no app), `{url}`.
- A worksheet the user may not open: its menu entry is not shown; a tab, a count or a chart from it says "Access denied" or stays away, the rest works.
