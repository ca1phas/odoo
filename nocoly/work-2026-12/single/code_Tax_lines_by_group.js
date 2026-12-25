// A document's lines, from both ends. HAP hands a code step at most a hundred records of one search (more and the run
// fails), so a document's lines come from two searches: the first hundred in their order, as before (input.x), and the
// last hundred in the opposite order (input.x_2). This puts them together, each line once by its record id, in their
// order, back into input.x: the code below then reads up to two hundred lines as if one search had found them. With up to
// a hundred lines nothing is touched. (hundred.py puts this in front of a step's own code; offline cases: both_check.js.)
// BOTH.key is the input that holds the record ids, BOTH.lists every input that has a column of the lines, BOTH.count the
// input that says how many lines there are. It is looked at only when both searches came back full with no line in common,
// the one case in which lines can be missing (a count read while lines are being saved may be behind): when there are more,
// the run stops here rather than go on with some of them; with BOTH.tell it goes on and BOTH.problem says so, for a step
// that has a way of its own to report it.
var BOTH = {"key": "line", "lists": ["kind", "sub", "total", "groups", "tbase", "no", "seq", "choice", "line"], "count": "line_count", "tell": true};
(function () {
  function cells(v) {
    if (v === undefined || v === null) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    var s = String(v).trim();
    if (!s) return [];
    if (s.charAt(0) === '[') {
      try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {}
    }
    return [s];
  }
  var FULL = 100, first = cells(input[BOTH.key]), last = cells(input[BOTH.key + '_2']), seen = {}, rest = [], i;
  for (i = 0; i < first.length; i++) if (String(first[i] || '')) seen[String(first[i])] = 1;
  for (i = last.length - 1; i >= 0; i--) {
    if (String(last[i] || '') && !seen[String(last[i])]) { seen[String(last[i])] = 1; rest.push(i); }
  }
  if (rest.length) {
    BOTH.lists.forEach(function (name) {
      var a = cells(input[name]), b = cells(input[name + '_2']), all = [], k;
      for (k = 0; k < first.length; k++) all.push(k < a.length ? a[k] : '');
      for (k = 0; k < rest.length; k++) all.push(rest[k] < b.length ? b[rest[k]] : '');
      input[name] = JSON.stringify(all);
    });
  }
  var read = first.length + rest.length, count = BOTH.count ? parseInt(String(input[BOTH.count] || ''), 10) : NaN;
  if (first.length >= FULL && rest.length >= FULL && count > read) {
    BOTH.problem = 'Only ' + read + ' of its ' + count + ' lines could be read. A document can have up to 200 lines.';
    if (!BOTH.tell) throw new Error(BOTH.problem);
  }
})();
// == the step's own script ==
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function list(v) {
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
var ORDER = ["SST 5%", "SST 6%", "SST 8%", "SST 10%", "SST 25 Per Card", "SST X Per Litre", "SST X Per Kilogram", "SST X %", "Not Applicable", "Exempt"];
function money(n) {
  n = Math.round(n * 100) / 100;
  var parts = Math.abs(n).toFixed(2).split('.');
  return (text(input.symbol) || 'RM') + ' ' + (n < 0 ? '-' : '') + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + parts[1];
}
var kinds = list(input.kind), subs = list(input.sub), taxes = list(input.tax), totals = list(input.total);
var lineGroups = list(input.groups), tbases = list(input.tbase);
var acc = {}, names = [];
for (var i = 0; i < subs.length; i++) {
  var kind = text(kinds[i]);
  if (kind && kind !== 'Product') continue;
  var gs = [];
  try { gs = JSON.parse(text(lineGroups[i]) || '[]'); } catch (e) { gs = []; }
  if (!Array.isArray(gs) || !gs.length) continue;
  var sub = num(subs[i]);
  var tax = taxes.length ? num(taxes[i]) : num(totals[i]) - sub;
  var base = text(tbases[i]) ? num(tbases[i]) : sub;       // a discount line's base before the cent (F3)
  var rates = 0;
  for (var j = 0; j < gs.length; j++) rates += Math.abs(num(gs[j][1]));
  for (var j = 0; j < gs.length; j++) {
    var name = text(gs[j][0]);
    if (!acc[name]) { acc[name] = {base: 0, tax: 0}; names.push(name); }
    acc[name].base += base;
    acc[name].tax += gs.length === 1 ? tax : (rates ? tax * Math.abs(num(gs[j][1])) / rates : (j === 0 ? tax : 0));
  }
}
function place(n) { var k = ORDER.indexOf(n); return k < 0 ? ORDER.length : k; }
names.sort(function (a, b) { return place(a) - place(b); });
var bases = {};
for (var k = 0; k < names.length; k++) bases[money(acc[names[k]].base)] = true;
var same = Object.keys(bases).length <= 1;
output = {
  labels: names.map(function (n) { return same ? n : n + ' on ' + money(acc[n].base); }).join('\n'),
  amounts: names.map(function (n) { return money(acc[n].tax); }).join('\n')
};

// What each section does on the customer's copy (sections.py, 23 Dec 2026). Every line of the document in one text, one entry a line that prints otherwise than by itself:
//   |<Line No.>:<mark>|      H            left out (it stands in a section whose composition is hidden)
//                            P            without its price, discount and amount (in a section whose prices are hidden)
//                            N            a subsection's heading without a total
//                            T=<a>;B<b>;            a section's heading with what it comes to: a without tax, b with tax
//                            C=<a>;B<b>;X<taxes>~   a section printed as one line in place of its products; a and b empty when its section hides the prices
// It stands behind taxlines.py's code and uses its text(), list() and num(). ALWAYS: every section prints its total (orders); else only one with a choice (invoices: a
// combo's heading is a section there, and the lines after it are not the combo's).
var ALWAYS = false;
(function () {
  if (output.sections !== undefined) return;
  output.sections = '';
  var kind = list(input.kind), sub = list(input.sub), tax = list(input.tax), total = list(input.total), group = list(input.groups);
  var no = list(input.no), seq = list(input.seq), pos = list(input.pos), choice = list(input.choice), down = list(input.down), rows = [], out = [], i;
  for (i = 0; i < kind.length; i++) {
    rows.push({i: i, kind: text(kind[i]) || 'Product', no: text(no[i]), seq: num(seq[i]), pos: pos.length ? num(pos[i]) : i, choice: text(choice[i]), down: num(down[i]) === 1,
      a: num(sub[i]), b: num(sub[i]) + (tax.length ? num(tax[i]) : num(total[i]) - num(sub[i])), groups: text(group[i])});
  }
  if (!rows.some(function (r) { return r.kind === 'Section' || r.kind === 'Subsection'; })) return;
  rows.sort(function (x, y) { return x.seq - y.seq || x.pos - y.pos || x.i - y.i; });
  var section = null, under = null;
  rows.forEach(function (r) {
    if (r.kind === 'Section') { section = r; under = null; } else if (r.kind === 'Subsection') { under = r; r.up = section; }
    if (r.kind === 'Section' || r.kind === 'Subsection') {
      r.sum = [0, 0]; r.taxes = []; r.only = false;
      return;
    }
    r.up = under || section;
    for (var p = r.up; p; p = p.up) {
      p.sum[0] += r.a; p.sum[1] += r.b;
      if (r.kind === 'Product' && !r.down) p.only = true;
      var gs = [];
      try { gs = JSON.parse(r.groups || '[]'); } catch (e) {}
      if (r.kind === 'Product') gs.forEach(function (g) { var n = text(g[0]); if (n && p.taxes.indexOf(n) < 0) p.taxes.push(n); });
    }
  });
  var hides = function (r, what) { for (var p = r.up; p; p = p.up) if (p.choice === what) return true; return false; };
  var two = function (n) { return (Math.round((n + (n < 0 ? -1e-9 : 1e-9)) * 100) / 100).toFixed(2); };
  rows.forEach(function (r) {
    var mark = '';
    if (hides(r, 'Hide Composition')) mark = 'H';
    else if (r.kind === 'Section' || r.kind === 'Subsection') {
      var silent = hides(r, 'Hide Prices'), sums = silent ? '=;B;' : '=' + two(r.sum[0]) + ';B' + two(r.sum[1]) + ';';
      if (r.choice === 'Hide Composition') mark = 'C' + sums + 'X' + r.taxes.join(', ').replace(/[|~]/g, ' ') + '~';
      else if (silent) mark = 'N';
      else if (r.choice === 'Hide Prices' || (ALWAYS && r.only)) mark = 'T' + sums;
    } else if (r.kind === 'Product' && hides(r, 'Hide Prices')) mark = 'P';
    if (mark && r.no) out.push(r.no + ':' + mark);
  });
  output.sections = out.length ? '|' + out.join('|') + '|' : '';
})();
// == when not all its lines could be read ==
if (BOTH.problem) output = {labels: '', amounts: '', sections: ''};
