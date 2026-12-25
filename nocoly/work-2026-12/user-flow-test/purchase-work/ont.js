// What was received on a purchase order line, in the line's own unit (purchaselines.py; worksheets/24-purchase.md §14).
// Odoo 20: purchase_stock/models/purchase_order_line.py `_prepare_qty_received`: each done operation is converted to the line's unit, one that went back to the
//   vendor is taken off. Offline cases: node nocoly/build/received_qty_check.js
//
// In: factor, the size of the line's unit. got, gotSizes: the quantities of its done operations and the size of the unit each is in; back, backSizes: of those
//   that went back to the vendor. An operation without a size is taken to be in the line's unit.
// today, planned: the day it is now and the order's Expected Arrival (for a line without a day); own: the line's own Expected Arrival; before: what had arrived in time so far (purchaseboard.py, gap I6).
// Out: qty; ontime, how much of it arrived no later than expected.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/[^0-9.eE\-]/g, '')); return isNaN(n) ? 0 : n; }
function list(v) {
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v === undefined || v === null ? '' : v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return s.split(',');
}
var size = num(input.factor);
function sum(q, s) {
  var qs = list(q), ss = list(s), t = 0;
  for (var i = 0; i < qs.length; i++) {
    var own = ss.length === qs.length ? num(ss[i]) : 0;
    t += num(qs[i]) * (own && size ? own / size : 1);
  }
  return t;
}
var qty = Math.round((sum(input.got, input.gotSizes) - sum(input.back, input.backSizes)) * 10000) / 10000;
function day(v) { var m = /(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/.exec(String(v === undefined || v === null ? '' : v)); return m ? m[1] * 10000 + m[2] * 100 + m[3] * 1 : 0; }
var due = day(input.own) || day(input.planned), kept = due && day(input.today) > due;
output = { qty: String(qty), ontime: String(Math.max(0, kept ? Math.min(num(input.before), qty) : qty)) };
