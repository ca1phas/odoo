// The documents matching.py's shared sub-process "Invoicing Sub - Match a document" is run on, one list item each
// (through a relay over this list): the document, the other document, one item of the other to match (or none) and
// the mode ('match' or 'follow').
// Offline cases: node nocoly/build/match_pairs_check.js
//
// In (text): docs (the documents, a get-multiple's ids or one id), with, item, mode; or, for a match that is gone,
//   dentry centry dorigin corigin: its two documents and what they are ('Payment', or the document's Type). The
//   document followed then is the invoice, credit note, bill or receipt of the two, the other the one it was matched
//   with (Odoo's payment state is worked out on invoices only; a payment's entry carries none).
//   With docs, also: self, rde, rce: a payment's journal entry as it stood before it was booked again, and the Debit
//   entry key and Credit entry key of the matches it took part in then (get-multiple columns): the documents on the
//   other side of those matches (an invoice the payment was added to, say) are taken too, so they follow when the
//   payment's matches go.
//   A document among docs that is itself `self`, with no other given (a cancelled one), is taken once with each document it was
//   matched with, so that the matching can tell which payment it no longer names (ACC-B12, 24 Dec 2026).
// Out: items [{doc, with, item, mode}], count; doc1 and with1, the first item's document and the other (Unreconcile
//   runs the matching over that one document itself).
function list(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') {
    try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) {}
  }
  return s.split(',');
}
function str(v) {
  while (v && typeof v === 'object') v = Object.prototype.toString.call(v) === '[object Array]' ? v[0] : (v.value || v.name || v.key || '');
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' || s === '[]' ? '' : s;
}
var NOT_INVOICE = {'Payment': 1, 'Journal Entry': 1, '': 1};
var items = [], seen = {};
function add(doc, other, item, mode) {
  if (!doc || seen[doc + '|' + other]) return;
  seen[doc + '|' + other] = 1;
  items.push({doc: doc, with: other, item: item, mode: mode});
}
var de = str(input.dentry), ce = str(input.centry);
if (de || ce) {
  if (!NOT_INVOICE[str(input.dorigin)] || !ce) add(de, ce, '', 'follow');
  else add(ce, de, '', 'follow');
} else {
  var self = str(input.self), rde = list(input.rde), rce = list(input.rce);
  var others = rde.map(function (d, i) { return str(d) === self ? str(i < rce.length ? rce[i] : '') : str(d); }).filter(Boolean);
  list(input.docs).forEach(function (d) {
    d = str(d);
    if (d === self && !str(input.with) && others.length) others.forEach(function (o) { add(d, o, '', str(input.mode) || 'match'); });
    else add(d, str(input.with), str(input.item), str(input.mode) || 'match');
  });
  if (self) rde.forEach(function (d, i) {
    d = str(d);
    var c = str(i < rce.length ? rce[i] : '');
    add(d === self ? c : d, str(input.with), '', str(input.mode) || 'match');
  });
}
output = {items: items, count: String(items.length), doc1: items.length ? items[0].doc : '',
          with1: items.length ? items[0]['with'] : ''};
