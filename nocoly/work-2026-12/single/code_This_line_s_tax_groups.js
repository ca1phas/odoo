function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function list(v) {
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
var groups = list(input.group), rates = list(input.rate), kinds = list(input.computation);
var out = [], at = {};
for (var i = 0; i < groups.length; i++) {
  var name = text(groups[i]);
  if (!name) continue;
  var rate = text(kinds[i]).indexOf('Percentage') === 0 ? num(rates[i]) : 0;
  if (at[name] === undefined) { at[name] = out.length; out.push([name, rate]); } else { out[at[name]][1] += rate; }
}
output = {groups: out.length ? JSON.stringify(out) : ''};
