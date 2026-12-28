// What an expense books beyond the receipt of an employee-paid one (hr_expense.py: _prepare_payments_vals, _prepare_linked_bill_payment_vals,
// _prepare_linked_bill_paid_by_employee_payment_vals, _get_move_line_name). For expensebook.py. Offline cases: node expensebook_check.js
//
// mode 'company': the company paid. In: total ename desc acc (the expense's account) macc mname (the method's outstanding account and name) mid (the
//   method) allowed (the methods the company allows; none: all) tid tname tcomp tamt tacc tg tbg (its taxes) bill bnum bstate (the bill it names)
//   send receive (the keys of Payment Type). Out: why ('-': it can be booked), amount, ptype, lines (payment_entry.js `xlines`; '-' when it pays a
//   bill: what the bill owes is booked), cost (what the analytic account carries), label, plain ('1': no bill).
// mode 'moved': the employee paid what a vendor's bill asks for: the debt goes from the vendor to the employee. In: total ename desc vendor contact (their
//   Record IDs) vparent cparent (the company each belongs to, whom the debt is booked on) bacc (the account the bill is owed on) vacc vcacc coacc (the payable account of the vendor, of their company, of ours) bill bnum bstate bvendor.
//   Out: why, account, from (whom the debt was owed to), to (whom it is owed to now), amount, label.
// mode 'cost': what a payment made for an expense puts on an analytic account, from the items it keeps. In: lines (payment_entry.js `xlines`). Out: cost, label,
//   plain ('0': it pays a bill, or it is no such payment).
function str(v) {
  while (v && typeof v === 'object') v = Array.isArray(v) ? v[0] : (v.value || v.name || '');
  var s = v === undefined || v === null ? '' : String(v).trim();
  return s === 'null' || s === 'undefined' || s === '[]' ? '' : s;
}
function list(v) {
  if (v === undefined || v === null) return [];
  if (Array.isArray(v)) return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); return Array.isArray(j) ? j : [j]; } catch (e) {} }
  return [s];
}
function first(v) { return str(list(v)[0]); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function R(x) {
  if (!x) return 0;
  var n = x * 100;
  var r = Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50));
  return r / 100 || 0;
}
function money(x) { return R(x).toFixed(2); }
function at(a, i) { return i < a.length ? str(a[i]) : ''; }

var why = [], total = R(num(input.total)), sign = total < 0 ? -1 : 1, abs = Math.abs(total);
var label = str(input.ename) + ': ' + str(input.desc).split('\n')[0].slice(0, 64);
var bill = first(input.bill), bstate = first(input.bstate);
if (!total) why.push('There is no amount on this expense.');
if (bill && bstate !== 'Posted') why.push('The bill ' + first(input.bnum) + ' is not posted: post it first, or choose another one.');

function company() {
  var ids = [], taxes = [], rate = 0, acc = str(input.acc), macc = str(input.macc), mname = str(input.mname) || 'No Payment Method';
  var tid = list(input.tid), tname = list(input.tname), tcomp = list(input.tcomp), tamt = list(input.tamt), tacc = list(input.tacc),
      tg = list(input.tg), tbg = list(input.tbg), allowed = list(input.allowed).map(str).filter(String);
  if (!macc) why.push("You can't create a new payment without an outstanding payments/receipts account set either on the company or the " + mname + ' payment method in the journal.');
  if (allowed.length && allowed.indexOf(str(input.mid)) < 0) why.push('The company does not pay expenses with ' + mname + ': choose another Payment Method.');
  if (!bill) tid.forEach(function (x, i) {
    var id = str(x);
    if (!id || ids.indexOf(id) >= 0) return;
    ids.push(id);
    var t = {id: id, name: at(tname, i), comp: at(tcomp, i), amt: num(at(tamt, i)), acc: at(tacc, i), g: at(tg, i), bg: at(tbg, i)};
    if (t.comp.indexOf('Percentage') !== 0) why.push('The tax ' + t.name + ' is not a percentage: only percentage taxes can be used on an expense.');
    taxes.push(t);
    rate += t.amt;
  });
  // the amount is taken as tax included, as Odoo does for every expense
  var base = rate ? abs / (1 + rate / 100) : abs, sum = 0, lines = [], grids = [];
  taxes.forEach(function (t) {
    t.bg.split(',').forEach(function (g) { g = g.trim(); if (g && grids.indexOf(g) < 0) grids.push(g); });
    var amt = R(base * t.amt / 100);
    if (!amt) return;                                 // a tax line that comes to nothing is dropped
    sum = R(sum + amt);
    lines.push({name: t.name, account: t.acc || acc, balance: money(sign * amt), tax: t.id, taxes: '', grids: t.g, base: money(sign * R(base))});
  });
  lines.unshift({name: label, account: acc, balance: money(sign * R(abs - sum)), tax: '', taxes: ids.join(','), grids: grids.join(', '), base: ''});
  return {why: why.join('\n') || '-', amount: money(abs), ptype: str(sign < 0 ? input.receive : input.send), lines: bill ? '-' : JSON.stringify(lines),
          cost: money(-sign * R(abs - sum)), label: label, plain: bill ? '0' : '1'};
}

function moved() {
  var vendor = first(input.vendor), contact = first(input.contact);
  if (total < 0) why.push('An amount below zero cannot be paid back to the employee on a bill.');
  if (!vendor) why.push('Choose the Vendor whose bill was paid.');
  if (!contact) why.push('No work contact found for the employee ' + str(input.ename) + ', please configure one.');
  if (vendor && vendor === contact) why.push('The Vendor of the bill is the employee: choose the vendor who sent the bill.');
  if (bill && vendor && first(input.bvendor) && first(input.bvendor) !== vendor) why.push('The bill ' + first(input.bnum) + ' is of another vendor.');
  var account = bill && first(input.bacc) || first(input.vacc) || first(input.vcacc) || first(input.coacc);
  if (!account) why.push('No payable account was found for the vendor.');
  return {why: why.join('\n') || '-', account: account, from: first(input.vparent) || vendor, to: first(input.cparent) || contact, amount: money(abs), label: label};
}

function cost() {
  var l = list(input.lines)[0], x = l && typeof l === 'object' ? l : null;
  return {cost: x ? money(-num(x.balance)) : '0.00', label: x ? str(x.name) : '', plain: x ? '1' : '0'};
}

output = str(input.mode) === 'moved' ? moved() : str(input.mode) === 'cost' ? cost() : company();
