// The analytic share of an invoice line (Odoo 19 account_move_line.py _prepare_analytic_distribution_line: amount =
// -balance x percentage / 100): income lines (customer invoices and receipts, vendor credit notes) count plus, cost lines
// (vendor bills and receipts, customer credit notes) minus. In: type (the document's Type), sub (the line's Subtotal), pct.
// A tax with no account of its own is booked on the line's account, so it is shared like the line (account_tax.py
// _prepare_base_line_tax_repartition_grouping_key): SST that cannot be claimed back is cost. In for that: tot (the line's
// Total), off (the discount taken off the tax base at once, in percent) and the line's taxes, one entry per tax in every
// list: tcomp, tamt, tseq, taff, taby, tacc and tracc (the tax's account on invoices and on credit notes).
// Out: amount, customer ('1' for a customer document: its category is Customer Invoice, else Vendor Bill).
var t = String(input.type === undefined || input.type === null ? '' : input.type);
var plus = /Customer Invoice|Sales Receipt|Vendor Credit Note|af9b889e|82d8153e|9811176a/.test(t);
var cust = /Customer|Sales Receipt|af9b889e|eab71e3d|82d8153e/.test(t);
var refund = /Credit Note|eab71e3d|9811176a/.test(t);
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { return parseFloat(text(v).replace(/,/g, '')) || 0; }
function yes(v) { return /^(1(\.0+)?|true)$/i.test(text(v)); }
function R(x) {   // two decimals, half away from zero
  if (!x) return 0;
  var n = x * 100;
  return Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50)) / 100 || 0;
}
function list(v) {   // the values of several records come as a list or as the JSON text of one
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
var pct = num(input.pct), rate = num(input.rate) || 1, sub = num(input.sub), tax = text(input.tot) ? R(num(input.tot) - sub) : 0;
// The line's tax over its taxes, as "Book one document" shares it out: in their order, each on the base and on what an
// earlier tax added to it, and the last one takes what is left. Only what falls on the line's own account counts here.
var comp = list(input.tcomp), all = comp.map(function (c, i) {
  function at(name) { return list(input[name])[i]; }
  return {comp: text(c), amt: num(at('tamt')), seq: num(at('tseq')), aff: yes(at('taff')), aby: yes(at('taby')),
          acc: text(refund ? at('tracc') : at('tacc')), pos: i};
}).sort(function (a, b) { return a.seq - b.seq || (b.aff ? 1 : 0) - (a.aff ? 1 : 0) || a.pos - b.pos; });
var share = all.filter(function (x) { return /Percentage/.test(x.comp) && x.amt !== 0; });
if (!share.length) share = all.filter(function (x) { return x.amt !== 0; });
var left = tax, raised = 0, onLine = 0, base = sub * (1 - num(input.off) / 100);
if (tax !== 0) share.forEach(function (x, k) {
  var amount = k === share.length - 1 ? R(left) : R((base + (x.aby ? raised : 0)) * x.amt / 100);
  left = R(left - amount);
  if (x.aff) raised += amount;
  if (!x.acc) onLine += R(amount * rate);
});
var a = R(R(sub * pct / 100 * rate) + R(onLine * pct / 100));   // in ringgit
output = { amount: plus ? a : -a || 0, customer: cust ? '1' : '0' };
