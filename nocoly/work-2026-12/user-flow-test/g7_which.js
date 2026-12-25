// Leads: which of the ticked opportunities stays, and what it takes over.
// The most advanced one stays: open before lost, then the stage, the probability, the oldest one. Won and merged ones are left out.
function list(v) { if (typeof v === 'string') { v = v.trim(); if (!v) return []; try { v = JSON.parse(v); } catch (e) { v = [v]; } } return Object.prototype.toString.call(v) === '[object Array]' ? v : (v === undefined || v === null ? [] : [v]); }
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(text(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
var ids = list(input.ids), get = {}, keys = ['names', 'stage', 'prob', 'status', 'notes', 'made', 'revenue', 'priority', 'email', 'phone', 'company', 'contact', 'referred'], i, k;
for (k = 0; k < keys.length; k++) get[keys[k]] = list(input[keys[k]]);
var seq = {}, sn = list(input.snames), sq = list(input.sseq);
for (i = 0; i < sn.length; i++) seq[text(sn[i])] = num(sq[i]);
var all = [], out = 0;
for (i = 0; i < ids.length; i++) {
  var o = {id: text(ids[i])};
  for (k = 0; k < keys.length; k++) o[keys[k]] = text(get[keys[k]][i]);
  if (o.status === 'Won' || o.status === 'Merged') { out++; continue; }
  o.rank = [o.status === 'Lost' ? 0 : 1, seq[o.stage] || 0, num(o.prob)];
  all.push(o);
}
all.sort(function (a, b) {
  for (var j = 0; j < 3; j++) if (a.rank[j] !== b.rank[j]) return b.rank[j] - a.rank[j];
  return a.made < b.made ? -1 : a.made > b.made ? 1 : a.id < b.id ? -1 : 1;
});
function first(key) { for (var j = 0; j < all.length; j++) if (all[j][key]) return all[j][key]; return ''; }
function firstNumber(key) { for (var j = 0; j < all.length; j++) if (num(all[j][key])) return String(num(all[j][key])); return '0'; }
var go = all.length >= 2 && all.length <= 5, rest = [], notes = [], most = 0, names = [], say;
for (i = 0; i < all.length; i++) {
  if (i) { rest.push({id: all[i].id, keep: all[0].id}); names.push(all[i].names); }
  if (all[i].notes) notes.push(all[i].notes);
  most = Math.max(most, num(all[i].priority));
}
if (go) say = names.join(', ') + (names.length === 1 ? ' was' : ' were') + ' merged into ' + all[0].names + '.';
else if (all.length > 5) say = 'Nothing was merged. Tick at most five opportunities at a time.';
else say = 'Nothing was merged. Tick at least two opportunities' + (out ? ' that are not won.' : '.');
if (go && out) say += ' Won opportunities were left out.';
output = {go: go ? '1' : '0', say: say, keep: go ? all[0].id : 'none', rest: go ? rest : [{id: 'none', keep: 'none'}], notes: notes.join('\n\n'), revenue: firstNumber('revenue'), priority: String(most),
  email: first('email'), phone: first('phone'), company: first('company'), contact: first('contact'), referred: first('referred')};
