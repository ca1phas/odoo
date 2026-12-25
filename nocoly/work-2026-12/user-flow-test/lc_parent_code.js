// What a service on a confirmed order makes: a project, a task (projectsold.py). Odoo 20.0: sale_project/models/sale_order_line.py `_timesheet_service_generation`,
// `_timesheet_create_project_prepare_values`, `_timesheet_create_project`, `_timesheet_create_task_prepare_values`; sale_timesheet/models/sale_order_line.py
// `_convert_qty_company_hours`. ES5 only. Offline cases: node nocoly/build/projectsold_check.js
//
// `words` (modes order and line): the options of Create on Order as [[key, label, word]], word one of task, both, project; `service`: [key, label] of the product type.
// mode 'order'  In: lines, kinds, types (lists, one entry a line), token, latest. Out: go '1' when this run is the order's last one and a line makes something; many '1' when more than
//               one line makes a project; list [{line}] (the list itself: as a JSON text HAP makes no records of it).
// mode 'key'    In: order, template (ids). Out: key: one project an order, and one an order and template.
// mode 'line'   In: kind; own, made (the project and the task the line has); same, samehours (the project of that key there is already); template, templatename, templatehours; job, jobline
//               (the product's project, the order line it is billed on), orderjob, orderjobline (the order's project); many; quantity, factor (hours in one unit), optional; number,
//               reference (of the order), customer, company (whose person the customer is), text (of the line), product, code.
//               Out: project 'make', 'join' (that of the order's other services), 'has', 'product', 'order' or 'none'; template '1' when there is one; place (product, order: which one);
//               task 'make' or 'none'; named, about, whole (a new project: its name, text and hours); title, body, hours (of the task); all (the hours of the project joined).
// mode 'hours'  In: quantity, factor. Out: hours.
// mode 'tell'   In: projects, job (the order's projects, and the project it names). Out: list [{project}], any '1' or '0'.
var ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/ig;
function text(v) {
  if (v === undefined || v === null) return '';
  return typeof v === 'object' ? JSON.stringify(v) : String(v);
}
function ids(v) { return (text(v).match(ID) || []).map(function (x) { return x.toLowerCase(); }); }
function id(v) { return ids(v)[0] || ''; }
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.eE+-]/g, '')); return isNaN(n) ? 0 : n; }
function list(v) { var s = text(v); if (!s) return []; try { var a = JSON.parse(s); return Array.isArray(a) ? a : [a]; } catch (e) { return [s]; } }
function bare(v) { return text(v).replace(/^\[?"?|"?\]?$/g, ''); }
function word(v) {
  var got = '';
  list(input.words).forEach(function (w) { if (text(v).indexOf(w[0]) >= 0 || bare(v) === w[1]) got = w[2]; });
  return got;
}
function service(v) { var s = list(input.service); return text(v).indexOf(s[0]) >= 0 || bare(v) === s[1]; }
function hoursOf(q, f) { return Math.floor(Math.abs(num(q)) * (num(f) > 0 ? num(f) : 1) * 100 + 0.5 + 1e-7) / 100; }
function safe(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
if (input.mode === 'order') {
  var kinds = list(input.kinds), types = list(input.types), make = [], first = [], projects = 0;
  ids(input.lines).forEach(function (line, i) {
    var w = service(types[i]) ? word(kinds[i]) : '';
    if (!w) return;
    (w === 'task' ? make : first).push({ line: line });
    if (w !== 'task') projects += 1;
  });
  make = first.concat(make);                             // those that make a project go before those that need one (25 Dec 2026)
  var fixes = kinds.some(function (k, i) { var r = list(input.repair); return service(types[i]) && r.length && (text(k).indexOf(r[0]) >= 0 || bare(k) === r[1]); });   // a service that makes a repair order (25 Dec 2026)
  output = { go: make.length && text(input.token) === text(input.latest) ? '1' : '0', many: projects > 1 ? '1' : '0', list: make, repairs: fixes && text(input.token) === text(input.latest) ? '1' : '0' };
} else if (input.mode === 'key') {
  output = { key: id(input.order) + (id(input.template) ? '/' + id(input.template) : '') };
} else if (input.mode === 'hours') {
  output = { hours: hoursOf(input.quantity, input.factor).toFixed(2) };
} else if (input.mode === 'tell') {
  var seen = {}, all = ids(input.projects).concat(ids(input.job)).filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; });
  output = { list: all.map(function (x) { return { project: x }; }), any: all.length ? '1' : '0' };
} else {
  var kind = word(input.kind), q = num(input.quantity), t = id(input.template), project = 'none', place = '', billed = true;
  if (kind && !(num(input.optional) > 0 && !q)) {
    if (kind !== 'task') project = id(input.own) ? 'has' : id(input.same) ? 'join' : 'make';
    else if (id(input.job)) { project = 'product'; place = id(input.job); billed = !!id(input.jobline); }
    else if (id(input.orderjob)) { project = 'order'; place = id(input.orderjob); billed = !!id(input.orderjobline); }
  }
  var task = project !== 'none' && !id(input.made) && (kind === 'both' || kind === 'task' && q > 0) ? 'make' : 'none';
  var lines = text(input.text).split(/\r?\n/), one = lines.length === 1 && lines[0], product = (text(input.code) ? '[' + text(input.code) + '] ' : '') + text(input.product);
  var named = (text(input.reference) ? text(input.reference) + ' - ' : '') + text(input.number) + ' - ' + (text(input.company) || text(input.customer)), about = '';
  if (t) named += ' - ' + text(list(input.templatename)[0]);
  else if (num(input.many) < 1) {
    var rest = lines.slice();
    if (rest[0] === product || rest[0] === text(input.product)) rest.shift();
    if (rest.length === 1 && rest[0]) named += ' - ' + rest[0];
    else { named += ' - ' + product; about = rest.map(safe).join('<br/>'); }
  }
  var hours = hoursOf(q, input.factor), had = num(input.samehours), its = num(input.templatehours);
  output = { project: project, template: t ? '1' : '0', place: place, task: task, named: named, about: about, title: (billed ? '' : text(input.number) + ' - ') + (one || product), body: one ? '' : lines.map(safe).join('<br/>'),
             hours: hours.toFixed(2), whole: (its > 0 ? its : hours).toFixed(2), all: (its > 0 ? had : Math.round((had + hours) * 100) / 100).toFixed(2) };
}
