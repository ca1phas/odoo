module.exports=function(input){var output;// Purchase Matching on a vendor bill (billmatch.py): which of the bill's lines belong to which line of the purchase order.
// Odoo 20.0: purchase/models/account_invoice.py `_update_purchase_order_lines` (a line of the order takes the bill lines of its
// product, nearest quantity first, then nearest price, until nothing is left to bill) and purchase_bill_line_match.py
// `action_match_lines` (what is left of a product goes to its last line of the order).
// Offline cases: node nocoly/build/bill_match_check.js
//
// Five modes. Every list has one entry a record, in the same order.
//   before: lines (the order's product lines), bill (the bill's product lines not matched yet), order (its reference).
//     Out: go '1' or '0', and text, why nothing can be done.
//   take, for one line of the order: me, last (the order's last line of this product), ordered, billed, price, factor (what its
//     unit holds of the reference unit); the bill's lines of its product: ids, qtys, prices, factors.
//     later '1': what the order has no more room for is left alone, for the other orders the bill names (purchasebilling.py).
//     Out: chosen (the ids it takes, with commas), any '1' or '0', newbilled (its Billed Qty with them).
//   after: names (the labels of the lines still not matched), was (the lines not matched before this order), order.
//     Out: took '1' or '0' (did this order take a line), text, what is said to whoever pressed the button.
//   undo: lines (the bill's matched lines). Out: go, text.
//   release, for one line of the bill: qty, factor, billed and unit (of its line of the order). Out: left, the Billed Qty without it.
var MOST = 100;                                  // a search gives a step no more; at that number some may be missing
function isList(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
function list(v) {
  if (v === undefined || v === null) return [];
  if (isList(v)) return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); return isList(j) ? j : [j]; } catch (e) {} }
  return s.split(',');
}
function str(v) {
  while (v && typeof v === 'object') v = isList(v) ? v[0] : (v.value || v.name || v.key || '');
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' || s === '[]' ? '' : s;
}
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function round(n) { return Math.round((n + (n < 0 ? -1e-9 : 1e-9)) * 100) / 100; }
function factor(v) {                             // of one unit; the records of a relation come as a list, also as its text
  var n = num(typeof v === 'string' && v.trim().charAt(0) === '[' ? list(v) : v);
  return n > 0 ? n : 1;
}
var mode = str(input.mode);
var credit = str(list(input.type)[0]) === 'Vendor Credit Note', doc = credit ? 'This credit note' : 'This bill';   // type: the document's Type
var small = credit ? 'this credit note' : 'this bill';
if (mode === 'before') {
  var order = str(input.order) || 'The order', lines = list(input.lines).filter(str).length, bill = list(input.bill).filter(str).length;
  var why = !bill ? doc + ' has no product line left to match.'
    : !lines ? order + ' has no product line.'
    : bill >= MOST ? doc + ' has ' + MOST + ' product lines or more to match. Purchase Matching takes fewer. Nothing was changed.'
    : lines >= MOST ? order + ' has ' + MOST + ' product lines or more. Purchase Matching takes fewer. Nothing was changed.' : '';
  output = { go: why ? '0' : '1', text: why || '-' };
} else if (mode === 'undo') {
  var many = list(input.lines).filter(str).length >= MOST;
  output = { go: many ? '0' : '1', text: many ? doc + ' has ' + MOST + ' matched lines or more. Unmatch takes fewer. Nothing was changed.' : '-' };
} else if (mode === 'take') {
  var qtys = list(input.qtys), prices = list(input.prices), factors = list(input.factors);
  var unit = factor(input.factor), price = num(input.price), ordered = num(input.ordered), billed = num(input.billed);
  var free = list(input.ids).map(str).map(function (id, i) {
    return { id: id, at: i, qty: num(qtys[i]) * factor(factors[i]) / unit, off: Math.abs(num(prices[i]) - price) };
  }).filter(function (l) { return l.id; });
  var nearest = function (goal) {
    return function (a, b) {
      var d = Math.abs(a.qty - goal) - Math.abs(b.qty - goal);
      return Math.abs(d) > 1e-9 ? d : Math.abs(a.off - b.off) > 1e-9 ? a.off - b.off : a.at - b.at;
    };
  };
  free.sort(nearest(ordered));
  free.forEach(function (l, i) { l.at = i; });
  var left = ordered - billed, mine = [];
  while (free.length && left > 1e-9) {
    free.sort(nearest(left));
    mine.push(free.shift());
    left -= mine[mine.length - 1].qty;
  }
  if (str(input.me) && str(input.me) === str(input.last) && str(input.later) !== '1') { mine = mine.concat(free); }
  output = { chosen: mine.map(function (l) { return l.id; }).join(',') || '-', any: mine.length ? '1' : '0',
             newbilled: round(mine.reduce(function (sum, l) { return sum + l.qty; }, billed)) };
} else if (mode === 'after') {
  var with_ = str(input.order) || 'the order';
  var rest = list(input.names).map(function (n) { return str(n).split('\n')[0] || 'a line without a label'; });
  var few = rest.slice(0, 10).join('; ') + (rest.length > 10 ? '; and ' + (rest.length - 10) + ' more' : '');
  var took = list(input.was).filter(str).length > list(input.still).filter(str).length;      // was, still: the lines not matched before and after this order
  output = { took: took ? '1' : '0', text: !took ? 'Nothing was matched: ' + with_ + ' has no line, or nothing ' + (credit ? 'billed' : 'left to bill') + ', for ' + (few || small) + '.'
    : !rest.length ? 'Matched with ' + with_ + '. Every product line of ' + small + ' is matched.'
    : 'Matched with ' + with_ + '. Not matched, because it has no line or nothing ' + (credit ? 'billed' : 'left to bill') + ' for: ' + few + '. Choose another order for what is left.' };
} else {
  output = { left: Math.max(0, round(num(input.billed) - num(input.qty) * factor(input.factor) / factor(input.unit))) };
}

return output;}