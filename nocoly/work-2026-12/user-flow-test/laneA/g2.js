// In: team (its name), mine (its members), names, theirs (lists, one entry a team). Out: n = how many other teams have one of them, text = the words of the notice.
function A(v) { if (v === null || v === undefined || v === '') return []; if (Array.isArray(v)) return v; try { var j = JSON.parse(v); return Array.isArray(j) ? j : [j]; } catch (e) { return [v]; } }
function people(v) { return String(v === null || v === undefined ? '' : v).split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; }); }
var mine = people(input.mine), names = A(input.names), theirs = A(input.theirs), lines = [];
names.forEach(function (name, i) {
  var gone = people(theirs[i]).filter(function (p) { return mine.indexOf(p) >= 0; });
  if (gone.length) lines.push(name + ': ' + gone.join(', '));
});
output = { n: String(lines.length), text: lines.length ? 'A person can be in one sales team only. Who is in ' + (input.team || 'this team') + ' now was taken out of:\n' + lines.join('\n') : '-' };
