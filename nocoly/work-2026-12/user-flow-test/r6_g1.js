// Make Closing Entry on an SST-02 or SST-02A (taxclosing.py). Offline cases: node nocoly/build/tax_closing_check.js
// Odoo Enterprise (account_reports, _generate_tax_closing_entries): the tax booked in the period leaves the tax accounts for what is owed to (or by) the customs department.
//
// mode 'plan' (the whole report)  In (text): report status from to (the period, worked out), count total (the tax items of an SST-02: how many, their balance), counta totala (of an SST-02A), payable receivable journal (ids),
//      oldno oldstate (the closing entry of a report over the same days, if there is one)
//   Out: go ("1" or "0"), why, ref, words (the amount), side (owed: "to pay" or "to get back"), total, boxes (what the boxes of the return begin with), items (the line against the control account)
// mode 'item' (one tax account)   In: total (the balance of its tax items) account entry ref
//   Out: count, items (none, or the line that empties it)
function str(v) {
  while (v && typeof v === 'object') v = Object.prototype.toString.call(v) === '[object Array]' ? v[0] : (v.value || v.name || v.key || '');
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  if (/^\[.*\]$/.test(s)) { try { return str(JSON.parse(s)); } catch (e) {} }
  return s === 'null' || s === 'undefined' ? '' : s;
}
function cents(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isNaN(n) ? 0 : Math.round(Math.abs(n) * 100 + 1e-7) * (n < 0 ? -1 : 1) || 0; }
function money(c) { return (c / 100).toFixed(2); }
function rm(c) { return 'RM ' + money(Math.abs(c)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function day(v) { var m = /(\d{4})-(\d{2})-(\d{2})/.exec(str(v)); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
function row(account, entry, label, balance, seq) {       // a line whose balance (debit less credit) is `balance`
  return {account: account, entry: entry, label: label, debit: money(balance > 0 ? balance : 0), credit: money(balance < 0 ? -balance : 0), seq: String(seq)};
}
function plan() {
  var report = /SST-02A/.test(str(input.report)) ? 'SST-02A' : 'SST-02', second = report === 'SST-02A', why = '';
  var total = cents(second ? input.totala : input.total), count = Math.round(+str(second ? input.counta : input.count) || 0);
  var from = day(input.from), to = day(input.to), old = str(input.oldstate), owed = total < 0, account = str(owed ? input.payable : input.receivable);
  if (str(input.status) !== 'Ready' || !from || !to) why = 'The report is not worked out yet. Press Compute first.';
  else if (old && old !== 'Cancelled') why = 'There is a closing entry for these days already: ' + (str(input.oldno) || 'Draft') + (old === 'Draft' ? ', still a draft' : '') + '. Cancel or delete it before you make another one.';
  else if (!count || !total) why = 'No tax was booked from ' + from + ' to ' + to + ', so there is nothing to close.';
  else if (!account) why = 'The chart of accounts has no active account ' + (owed ? '440700 for the tax to pay' : '230300 for the tax to get back') + '.';
  else if (!str(input.journal)) why = 'There is no journal of the type Miscellaneous in use to book it in.';
  var ref = report + ' ' + from + ' – ' + to;
  return {go: why ? '0' : '1', why: why || '-', ref: ref, words: rm(total), side: owed ? 'to pay' : 'to get back', boxes: second ? 'SST02A_' : 'SST02_', total: money(Math.abs(total)),
          items: why ? [] : [row(account, '-', ref, total, 900)]};
}
function item() {
  var b = cents(input.total);
  return {count: b ? '1' : '0', items: b ? [row(str(input.account), str(input.entry), str(input.ref), -b, 10)] : []};
}
output = str(input.mode) === 'item' ? item() : plan();
