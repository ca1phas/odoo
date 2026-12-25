// A project made from a template (projecttemplates.py). Odoo 20.0: project/models/project_project.py `action_create_from_template` (:1418),
// project_task.py `copy_data` (:875) and `_resolve_copied_dependencies`. Offline cases: node nocoly/build/project_template_check.js
//
// mode 'dates'  In: start, end (chosen for the new project), tstart, tend (the template's), today (a day number, day 1 being 1 January 2000).
//               Out: start, end (the template's length from the start, today when none was chosen, if the template has both); shift, the days
//               between the two starts, and moves '1' when both are known.
// mode 'links'  In: tasks, copied (the new tasks and the one each was copied from), notes (what each task of the template waits for: `task:a,b;`).
//               Out: links [{task, original, waits}], waits being the copies of those, with commas; any '1' or '0'.
// mode 'pick'   In: people (the ids of a role's members), seed (any text). Out: user, one of them, or '-'; any '1' or '0'.
var ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/ig;
function flat(v) { return v === undefined || v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); }
function ids(v) { return (flat(v).match(ID) || []).map(function (x) { return x.toLowerCase(); }); }
function list(v) {                                                    // one entry a record, empty ones kept
  var t = flat(v).trim(), out;
  if (!t) return [];
  try { out = JSON.parse(t); } catch (e) { out = t.split(','); }
  return (Array.isArray(out) ? out : [out]).map(function (x) { return ids(x)[0] || ''; });
}
function day(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(flat(v).trim()); return m ? Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000) : null; }
function date(n) { return n === null ? '' : new Date(n * 86400000).toISOString().slice(0, 10); }
if (input.mode === 'dates') {
  var a = day(input.start), b = day(input.end), c = day(input.tstart), d = day(input.tend);
  if (/^(1|true)$/i.test(flat(input.copy).trim())) { c = null; d = null; }          // made with Copy: it starts without dates
  if (c !== null && d !== null) {
    if (a === null) a = Math.round(Date.UTC(1999, 11, 31) / 86400000) + Math.floor(Number(input.today));
    if (b === null) b = a + d - c;
  }
  var moves = a !== null && c !== null;
  output = { start: date(a), end: date(b), shift: moves ? a - c : 0, moves: moves ? '1' : '0' };
} else if (input.mode === 'pick') {
  var people = ids(input.people), sum = 0, seed = flat(input.seed);
  for (var i = 0; i < seed.length; i++) sum = (sum * 31 + seed.charCodeAt(i)) % 1000003;
  output = { user: people.length ? people[sum % people.length] : '-', any: people.length ? '1' : '0' };
} else {
  var tasks = list(input.tasks), copied = list(input.copied), of = {}, waits = {};
  copied.forEach(function (o, i) { if (o) of[o] = tasks[i]; });
  (flat(input.notes).match(/[0-9a-f-]{36}:[0-9a-f,-]*;/ig) || []).forEach(function (n) { var x = ids(n); waits[x[0]] = x.slice(1); });
  var links = [];
  tasks.forEach(function (t, i) {
    if (!copied[i]) return;                                           // a task made by hand in the meantime
    links.push({ task: t, original: copied[i],
                 waits: (waits[copied[i]] || []).map(function (w) { return of[w] || ''; }).filter(String).join(',') });
  });
  output = { links: links, any: links.length ? '1' : '0' };
}
