// A month ago
// A work center's last month (mfgfigures.py, gap I21; worksheets/45-manufacturing-more.md §10).
// Odoo 20.0: mrp/models/mrp_workcenter.py _compute_oee, _compute_performance, _compute_productive_time, _compute_blocked_time.
// mode 'since': now -> from, the same time a month earlier (the last day of a shorter month).
// mode 'figures': all, productive (minutes recorded), expected, real (minutes of the work orders that were finished), unclocked (the expected minutes of those without real ones: Odoo gives them
// their expected minutes as real ones when the order is produced) -> productive, lost (hours), oee, performance (%), as text; had: what the work center says now, the four joined by "|";
// same: '1' when nothing changed.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function r2(x) { return String(Math.round((x + 1e-9) * 100) / 100); }
if (input.mode === 'since') {
  var m = String(input.now || '').match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/), y = +m[1], mo = +m[2] - 1;
  if (mo < 1) { mo = 12; y--; }
  var two = function (n) { return (n < 10 ? '0' : '') + n; }, d = Math.min(+m[3], new Date(Date.UTC(y, mo, 0)).getUTCDate());
  output = { from: y + '-' + two(mo) + '-' + two(d) + ' ' + m[4] + ':' + m[5] + ':00' };
} else {
  var all = num(input.all), good = Math.min(num(input.productive), all), real = num(input.real) + num(input.unclocked);
  output = { productive: r2(good / 60), lost: r2((all - good) / 60), oee: r2(good && all ? good * 100 / all : 0), performance: String(Math.round(real ? num(input.expected) * 100 / real : 0)) };
  var now = [output.productive, output.lost, output.oee, output.performance], had = String(input.had || '').split('|');
  output.same = had.length === 4 && now.every(function (v, i) { return had[i] !== '' && num(v) === num(had[i]); }) ? '1' : '0';
}

// INPUTS [{"name": "mode", "value": "since", "type": null, "nodeId": ""}, {"name": "now", "value": "$5d39140d381d42d20db0c4da-nowTime$", "type": null, "nodeId": ""}]