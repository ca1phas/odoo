// The payments a document names (Invoices › Payments), once a match with one of them was made or taken off (ACC-B12, 24 Dec 2026).
// Odoo 20: account_payment.py _compute_reconciled…, account_partial_reconcile.py unlink. For matching.py's "Invoicing Sub - Match a
// document", after match_plan.js, which gives `link`. Offline cases: node nocoly/build/pay_names_check.js
//
// In (text): link 'on' or 'off'; entry and doc, the payment's journal entry and the document as asked for; gotentry and gotdoc, the
//   records found for them; pay, the payment of that entry; held, the ids of the payments the document names now.
// Out: act 'write' (ids is its new list, with commas), 'clear' (none is left) or '' (nothing changes, or it cannot be told).
var str = function (v) {
  if (Object.prototype.toString.call(v) === '[object Array]') v = v.length ? v[0] : '';
  v = v === undefined || v === null ? '' : String(v).trim();
  if (v.charAt(0) === '[') { try { v = str(JSON.parse(v)); } catch (e) {} }
  return v === 'null' || v === 'undefined' ? '' : v;
};
var list = function (v) {
  if (typeof v === 'string') { v = v.trim(); if (v.charAt(0) === '[') { try { v = JSON.parse(v); } catch (e) { v = []; } } else v = v ? v.split(',') : []; }
  return (v || []).map(str).filter(function (x, i, all) { return x && all.indexOf(x) === i; });
};
var held = list(input.held), pay = str(input.pay), link = str(input.link), act = '', next = held;
// a list of a hundred may be only the first hundred: it is left as it is
var sure = pay && str(input.entry) && str(input.entry) === str(input.gotentry) && str(input.doc) && str(input.doc) === str(input.gotdoc) && held.length < 100;
if (sure && link === 'on' && held.indexOf(pay) < 0) { next = held.concat([pay]); act = 'write'; }
if (sure && link === 'off' && held.indexOf(pay) >= 0) {
  next = held.filter(function (x) { return x !== pay; });
  act = next.length ? 'write' : 'clear';
}
output = {act: act, ids: act === 'write' ? next.join(',') : ''};
