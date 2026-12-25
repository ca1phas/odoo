# Operation Deck: one Odoo-like page for every module of EMS   (25 December 2026)

**The user's words (Travis, owner of the plug-in and an administrator of the app):** "我想要每一个module 都可以像POS 一样有一个 custom view page, make the worksheet as "Operation Deck" then include all the custom view page divide them into different view. It should using Odoo UI/UX."

So: a new worksheet **Operation Deck** in EMS (app `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org Nocoly). Each view of it is the custom page of one module. The Point of Sale page exists already (plug-in `6aebdcdfec7a57863c7f6d32`); it becomes one of the views as it is. All the others come from **one new view plug-in**, so that there is one look and one code to maintain. A setting of the view (`module`) says which module it opens.

Views, in this order: CRM · Sales · Point of Sale (existing plug-in) · Purchase · Inventory · Manufacturing · Repairs · Maintenance · Fleet · Invoicing · Expenses · Employees · Time Off · Recruitment · Project · Contacts.

## 1. What a page is
Odoo 19's web client for that app, on EMS's live data:
- **Top bar** (46 px, app colour, Odoo's layout): apps button (opens the launcher: the grid of all modules, switches inside the page), app name, the app's menus with drop-downs in Odoo's order and words, on the right the activities counter and the user's picture and name.
- **Control panel**: New button, breadcrumb trail with back, gear menu, search bar with facets (Filters, Group By, Favorites kept per user in localStorage), pager 1-80 / n, view switcher icons.
- **List**: sortable columns, tick boxes with an action bar, group by with folding groups, count and sum per group and in the foot, coloured badges for states, dates in words when late (red), monetary right-aligned, optional columns, 80 rows a page.
- **Kanban**: columns by stage or status with title, count, sum and progress bar, fold, quick look at the card's activities, tags, stars, avatar; dragging a card changes the stage where the app lets a user change it by hand, nowhere else.
- **Form**: status bar (buttons left, chevrons right), stat buttons, title, two-column groups, notebook with tabs, line tables with their totals, on the right (wide screens) or below the chatter: log of the record, discussion, planned activities.
- **Calendar, graph (bar, line, pie), pivot**: where Odoo offers them for that menu.
- **Dashboards** where Odoo has them: Inventory Overview (a card per operation type with counts to do, waiting, late), Accounting dashboard (a card per journal), Manufacturing overview (work centres), Maintenance dashboard (teams), Time Off dashboard, Project kanban, POS excluded.
- Loading as skeletons, empty screens with Odoo's smiling-face idea in words ("No quotation yet. Create one…"), errors as Odoo notifications, keyboard: Esc closes, arrow keys in the pager, `/` jumps to search. Works at 1440, 1024 and 390 px.

## 2. The rule that decides the design: never go round the app's own rules
EMS holds about 700 business rules, defaults, picker filters and look-ups. Most are checked **only in HAP's own form**; a write through the API skips them. So:
- **Create and edit** open HAP's own window (`utils.openNewRecord`, `utils.openRecordInfo`, from `mdye`), and the page refreshes when it closes. The Odoo-like form shows; its *Edit* button (key `e`) opens the window.
- **Buttons** are the app's own custom buttons for that record (`GetWorksheetBtns` with the record: only what is allowed now), run the way HAP's page runs them: at once, after a confirmation, or after filling in fields. A button that fills in fields gets an Odoo-like wizard only when every field of it is a plain one; otherwise open the record window, where the button is.
- The only direct writes: a kanban stage the user may change by hand (field not read-only for that user, not set by a workflow), stars / priority, marking an activity done through its own button. Read the answer and say when the app refused.
- Everything runs as the signed-in user. What the user may not see says so in Odoo's words; menus whose worksheets the user cannot open are not shown.
- No delete, no import, no send of any e-mail from the page.

## 3. Code (React 18, plain CSS with variables, no UI library; tailwind may stay out)
```
src/index.js  App.js                     shell, router (state in memory + last place in localStorage), error boundary
src/hap/api.js schema.js rows.js buttons.js format.js filter.js     data layer over window.api.call (see ../plugin_src/src/hap.js: it works live)
src/ui/…                                 NavBar Launcher ControlPanel SearchBar Pager List Kanban Form StatusBar StatButtons Notebook Lines Chatter Calendar Graph Pivot Dialog Notify Dropdown Badge Avatar Icon Empty Skeleton
src/styles/tokens.css odoo.css           Odoo 19's measures as variables: read them in /home/user/odoo/addons/web/static/src (primary_variables.scss, webclient/navbar, search/control_panel, views/list, views/kanban, views/form, views/fields/statusbar). Take measures and colours, write the CSS yourself, copy no file. Do not use Odoo's logo or name.
src/modules/<key>.js                     one file per module, only configuration
src/modules/dash/<key>.js                a module's own dashboard, when it has one
src/gen/map.js                           made by tools/resolve.mjs from ../uat/snap (worksheets, fields, options, views, buttons by name -> ids); the build stops when a name in a config does not exist
```
A module file (names as in the app, in English; resolve.mjs turns them into ids):
```js
export default { key:'sales', name:'Sales', color:'#…', icon:'…', home:'quotations',
 menus:[ {label:'Orders', items:['quotations','orders','teams','customers']}, {label:'To Invoice', items:['toInvoice']}, {label:'Products', items:['products','variants','pricelists']}, {label:'Reporting', items:['salesReport']}, {label:'Configuration', items:[…]} ],
 actions:{ quotations:{ title:'Quotations', ws:'Orders', domain:[['Status','in',['Quotation','Quotation Sent']]], views:['list','kanban','calendar','graph','pivot'],
   list:{ columns:['Number','Creation Date','Customer','Salesperson','Total','Status'], sums:['Total'], badge:{Status:{Quotation:'info','Sales Order':'success',Cancelled:'muted'}} },
   kanban:{ groupBy:'Status', title:'Customer', lines:['Number','Order Date'], amount:'Total', avatar:'Salesperson', drag:false },
   form:{ title:'Number', status:{field:'Status', steps:['Quotation','Quotation Sent','Sales Order']}, stats:[{label:'Deliveries', relation:'Transfers', to:'inventory.transfers'}], groups:[['Customer','Invoice Address','Delivery Address'],['Order Date','Pricelist','Payment Terms']], tabs:[{label:'Order Lines', lines:'Order Lines', columns:[…], totals:['Untaxed Amount','Taxes','Total']},{label:'Other Info', groups:[…]}] },
   search:{ filters:[{label:'My Quotations', domain:[['Salesperson','=','me']]}, …], groupBy:['Salesperson','Customer','Order Date:month'], default:['My Quotations'] }, empty:'…' }, … } }
```
What a config does not say is taken from the worksheet: form tabs and rows as in HAP's form, columns of its first view, options' colours, buttons of the record.

## 4. Quality
- A list opens in under two seconds after the first load; requests in parallel, cached schemas, no request per row (relations are read from the row itself).
- Numbers, money (RM, 2 decimals), dates (as Odoo shows them), empty fields and long texts are right in every view; a value the user may not read is not shown as 0.
- Clean under React's strict mode, no console errors, no warnings in the build.
- Tests: `tools/check.mjs` renders every action of every module against the live app in the browser and lists errors, empty screens and missing fields.

## 5. Working rules
UAT/FIX-GUIDE.md sections 1 and 4 hold (UAT = /tmp/claude-0/s/904649822862/scratchpad/uat), the browser helper is in UAT/GUIDE.md section 3. Test records: your own `TEST UAT DECK …`. Allowed beyond that: the worksheet *Operation Deck* and its views, and installing npm packages inside the plug-in's folder. Publishing a plug-in version is done by the main session.
