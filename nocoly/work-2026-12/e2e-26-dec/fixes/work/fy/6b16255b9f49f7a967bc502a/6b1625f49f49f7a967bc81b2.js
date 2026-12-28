// The matching numbers of the items of one account and partner whose matches are still open, as Odoo 20 numbers them
// (account_partial_reconcile.py _update_matching_number): the items one chain of matches joins form a group; the group
// takes the lowest number of its matches, with P in front while any of its items has something left, without once
// every one is matched in full (Odoo then shows its full reconcile's number). An item with no match has none. For
// matching.py's shared sub-process "Invoicing Sub - Match a document". Offline cases:
// node nocoly/build/match_numbers_check.js
//
// What is read: the two documents' items on the account; the matches just made (Matching # "P"); and, for each group
// whose number may move (match_plan.js n1 … n4: the groups of the items matched now, or of every item of the two
// documents when a match has gone), its items and its matches, by that number.
//
// In (text; a get-multiple's column arrives as a JSON array, one entry per record, in the same order):
//   aid adebit acredit anum        document A's items on the account: id, Debit, Credit, Matching #; bid … bnum: B's
//   hid … hnum, iid … inum,        the items of groups 1 to 4
//   jid … jnum, kid … knum       lid … lnum: the items of the exchange difference entries just made
//   rid rnum rd rc ramt rmatch     the matches just made: id, Number, Debit key, Credit key, Amount, Matching #
//   sid … smatch, tid … tmatch,    the matches of groups 1 to 4
//   uid … umatch, vid … vmatch
//   aamtc … lamtc                  the items' In Currency (debit less credit; empty in ringgit), and
//   rdamt rcamt … vdamt vcamt      the matches' amounts in the debit's and the credit's currency (empty in ringgit): an
//                                  item is matched in full only when nothing is left of it in either
//   n1 n2 n3 n4                    the numbers of groups 1 to 4 ('-' when none): an item read in another group is left
//                                  as it is
// Out: items (the items whose number changes: id, number), icount; recs (the matches: id, number), rcount.
function list(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') {
    try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) {}
  }
  return [s];
}
function str(v) {
  while (v && typeof v === 'object') v = Object.prototype.toString.call(v) === '[object Array]' ? v[0] : (v.value || v.name || v.key || '');
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' || s === '[]' ? '' : s;
}
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function R(x) {
  if (!x) return 0;
  var n = x * 100;
  var r = Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50));
  return r / 100 || 0;
}
function at(a, i) { return i < a.length ? a[i] : ''; }

var items = {}, order = [], just = {};             // just: read only as an exchange difference booked a moment ago, by this matching or another
['a', 'b', 'h', 'i', 'j', 'k', 'l'].forEach(function (p) {
  var id = list(input[p + 'id']), de = list(input[p + 'debit']), cr = list(input[p + 'credit']), nm = list(input[p + 'num']),
      am = list(input[p + 'amtc']);
  id.forEach(function (x, i) {
    x = str(x);
    if (!x || items[x]) return;
    if (p === 'l') just[x] = 1;
    items[x] = {id: x, residual: R(num(at(de, i)) - num(at(cr, i))), inCurrency: num(at(am, i)), number: str(at(nm, i))};
    order.push(x);
  });
});
var recs = [], seenRec = {};
['r', 's', 't', 'u', 'v'].forEach(function (p) {
  var rid = list(input[p + 'id']), rnum = list(input[p + 'num']), rd = list(input[p + 'd']), rc = list(input[p + 'c']),
      ramt = list(input[p + 'amt']), rmatch = list(input[p + 'match']),
      rda = list(input[p + 'damt']), rca = list(input[p + 'camt']);
  rid.forEach(function (x, i) {
    x = str(x);
    if (!x || seenRec[x]) return;
    seenRec[x] = 1;
    var n = parseInt(str(at(rnum, i)).replace(/\D/g, ''), 10);
    recs.push({id: x, n: isNaN(n) ? Infinity : n, label: str(at(rnum, i)).replace(/^0+(?=\d)/, ''), d: str(at(rd, i)),
               c: str(at(rc, i)), amt: R(num(at(ramt, i))), damt: num(at(rda, i)), camt: num(at(rca, i)), number: str(at(rmatch, i))});
  });
});
recs.sort(function (p, q) { return p.n - q.n || (p.id < q.id ? -1 : 1); });

recs.forEach(function (r) {
  if (items[r.d]) { items[r.d].residual = R(items[r.d].residual - r.amt); items[r.d].inCurrency -= r.damt; }
  if (items[r.c]) { items[r.c].residual = R(items[r.c].residual + r.amt); items[r.c].inCurrency += r.camt; }
});

// Odoo's walk: each match, in number order, joins its two items' groups under the lower number
var line2group = {}, groups = {};        // group key: the first match's index in `recs`
recs.forEach(function (r, i) {
  var gd = line2group[r.d], gc = line2group[r.c];
  if (gd !== undefined && gc !== undefined) {
    if (gd !== gc) {
      var lo = Math.min(gd, gc), hi = Math.max(gd, gc);
      groups[hi].lines.forEach(function (l) { line2group[l] = lo; });
      groups[lo].lines = groups[lo].lines.concat(groups[hi].lines);
      groups[lo].recs = groups[lo].recs.concat(groups[hi].recs, [r]);
      delete groups[hi];
    } else groups[gd].recs.push(r);
  } else if (gd !== undefined) {
    groups[gd].lines.push(r.c); groups[gd].recs.push(r); line2group[r.c] = gd;
  } else if (gc !== undefined) {
    groups[gc].lines.push(r.d); groups[gc].recs.push(r); line2group[r.d] = gc;
  } else {
    groups[i] = {lines: [r.d, r.c], recs: [r]};
    line2group[r.d] = line2group[r.c] = i;
  }
});

// Two documents of one customer matched in the same second: each run finds the other's new match too (Matching # "P", same account and partner),
// but not its items. Such a group is left to the run that made it (28 Dec 2026: it was numbered P1386 here, as if something were left).
var newItem = {}, newRec = {}, others = {};
Object.keys(groups).forEach(function (k) {
  var g = groups[k], first = recs[+k];
  if (!g.lines.some(function (l) { return items[l] && !just[l]; })) {
    g.lines.forEach(function (l) { others[l] = 1; });
    return;
  }
  var full = g.lines.every(function (l) { return items[l] && !items[l].residual && Math.abs(items[l].inCurrency) < 0.0005; });
  var number = first.n === Infinity ? 'P' : (full ? '' : 'P') + first.label;
  g.lines.forEach(function (l) { newItem[l] = number; });
  g.recs.forEach(function (r) { newRec[r.id] = number; });
});

var renumbered = {P: 1};
['n1', 'n2', 'n3', 'n4'].forEach(function (k) { var v = str(input[k]); if (v && v !== '-') renumbered[v] = 1; });
var outItems = [], outRecs = [];
order.forEach(function (id) {
  var have = items[id].number, want = newItem[id];
  if (others[id] || (just[id] && want === undefined)) return;
  if (want === undefined) {
    if (!have || !renumbered[have]) return;         // in no group read here: left as it is
    want = '';
  }
  if (want !== have) outItems.push({id: id, number: want});
});
Object.keys(newItem).forEach(function (id) {       // an item of a match that neither search returned
  if (!items[id]) outItems.push({id: id, number: newItem[id]});
});
recs.forEach(function (r) {
  if (newRec[r.id] !== undefined && newRec[r.id] !== r.number) outRecs.push({id: r.id, number: newRec[r.id]});
});
output = {items: outItems, icount: String(outItems.length), recs: outRecs, rcount: String(outRecs.length)};
