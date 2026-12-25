function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function list(v) {
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
var groups = list(input.group), rates = list(input.rate), kinds = list(input.computation);
// a tax that affects the base of the next ones raises their share of the line's tax: 2% and then 10% share as 2 and 10.2
var seqs = list(input.seq), affs = list(input.affects), abys = list(input.affected), eff = rates.map(num);
function yes(v) { return /^(1(\.0+)?|true)$/i.test(text(v)); }
function pct(i) { return text(kinds[i]).indexOf('Percentage') === 0; }
for (var a = 0; a < groups.length; a++) {
  if (!yes(affs[a]) || !pct(a)) continue;
  for (var b = 0; b < groups.length; b++) if (b !== a && pct(b) && yes(abys[b]) && !yes(affs[b]) && num(seqs[b]) >= num(seqs[a])) eff[b] += num(rates[b]) * num(rates[a]) / 100;
}
var out = [], at = {};
for (var i = 0; i < groups.length; i++) {
  var name = text(groups[i]);
  if (!name) continue;
  var rate = text(kinds[i]).indexOf('Percentage') === 0 ? eff[i] : 0;
  if (at[name] === undefined) { at[name] = out.length; out.push([name, rate]); } else { out[at[name]][1] += rate; }
}
output = {groups: out.length ? JSON.stringify(out) : ''};
