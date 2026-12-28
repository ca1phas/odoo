// The log of tasks going from stage to stage (taskanalysis.py), of which the burndown chart is drawn. Odoo 20.0: project/report/project_task_burndown_chart_report.py (how many tasks stood in
// each stage, day by day, out of the tracked changes of the stage) and project_time_by_stage_report.py. ES5 only. Offline cases: node nocoly/build/taskstages_check.js
//
// The task keeps a note of what the log knows: `stage id|project id|when (milliseconds)`, or nothing.
// mode 'change'  In: stage, project (lists of one record's id, or empty), noted, template, inproject, undertask (ticks: the task, its project or its main task is a template), at (when, for a test).
//                A tick arrives as "1.0"; three of them written into one text did not arrive as ticked (tried 23 Dec 2026), so each is an input of its own.
//                Out: leave '1' when it left the stage of the note: was (that stage), job (its project), days (spent there); enter '1' when it stands in another one now; note (the new one, '-': none).
// mode 'gone'    In: noted, at. Out: leave, was, job, days as above.
var ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
function text(v) {
  if (v === undefined || v === null) return '';
  return typeof v === 'object' ? JSON.stringify(v) : String(v);
}
function id(v) { var m = text(v).match(ID); return m ? m[0].toLowerCase() : ''; }
var at = parseFloat(text(input.at)) || Date.now(), was = text(input.noted).split('|'), had = was.length === 3;
var template = [input.template, input.inproject, input.undertask].some(function (t) { return parseFloat(text(t)) > 0; }), stage = template ? '' : id(input.stage), job = id(input.project);
if (!stage || !job) stage = job = '';
var same = had ? was[0] === stage && was[1] === job : !stage, gone = input.mode === 'gone' ? had : had && !same;
output = { leave: gone ? '1' : '0', was: had ? was[0] : '-', job: had ? was[1] : '-', days: (had ? Math.max(0, (at - parseFloat(was[2])) / 86400000) : 0).toFixed(2),
           enter: !same && stage && input.mode !== 'gone' ? '1' : '0', note: same ? text(input.noted) || '-' : stage ? stage + '|' + job + '|' + at : '-' };
