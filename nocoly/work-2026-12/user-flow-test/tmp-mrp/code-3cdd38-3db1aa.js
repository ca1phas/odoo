// Its minutes, and those above the expected time
// A work order's timer stops: what its open line of Work Center Time becomes.
// Odoo 20 mrp_workcenter.py _close: the line ends now; when the order's time has passed the expected time, the part above it
// becomes a line of its own with the Performance reason (Reduced Speed), or the whole line does when all of it is above.
// Real Duration stays the source: the line takes what Real Duration has that the order's closed lines do not have yet, so the
// lines always add up to it.
// In: real (Real Duration), expected (Expected Duration), closed (the closed lines' minutes, a list), now ("YYYY-MM-DD HH:mm:ss").
// Out: minutes and end of the open line; kind: 'productive', 'slow' (all of it) or 'split'; slow_minutes, slow_start of the
// second line when it is split.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var j = JSON.parse(v); return Array.isArray(j) ? j : [j]; } catch (e) { return String(v).split(','); }
}
function two(n) { return (n < 10 ? '0' : '') + n; }
function round(n) { return Math.round((n + 1e-9) * 100) / 100; }
function back(text, minutes) {                      // `minutes` before a date and time, as the same clock writes it
  var m = String(text || '').match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return String(text || '');
  var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) - Math.round(minutes * 60000));
  return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()) + ' ' + two(d.getUTCHours()) + ':' +
         two(d.getUTCMinutes()) + ':' + two(d.getUTCSeconds());
}
var real = num(input.real), expected = num(input.expected), before = 0;
list(input.closed).forEach(function (x) { before += num(x); });
var minutes = round(Math.max(0, real - before)), over = round(Math.max(0, real - expected));
var slow = Math.min(minutes, over), kind = slow <= 0 ? 'productive' : slow >= minutes ? 'slow' : 'split';
var start = kind === 'split' ? back(input.now, slow) : '';
output = { kind: kind, minutes: String(kind === 'split' ? round(minutes - slow) : minutes), end: kind === 'split' ? start : String(input.now || ''),
           slow_minutes: kind === 'split' ? String(slow) : '', slow_start: start };

// INPUTS [{"name": "real", "value": "$6b2a0267f628c04aa33cdd64-6b29326260452c88e554ae6c$", "type": null, "nodeId": ""}, {"name": "expected", "value": "$6b2a0267f628c04aa33cdd64-6b29326260452c88e554ae6b$", "type": null, "nodeId": ""}, {"name": "closed", "value": "$6b2a0293e4b29d3f7d230865-6b29ff5760452c88e554e7dd$", "type": null, "nodeId": ""}, {"name": "now", "value": "$5d39140d381d42d20db0c4da-nowTime$", "type": null, "nodeId": ""}]