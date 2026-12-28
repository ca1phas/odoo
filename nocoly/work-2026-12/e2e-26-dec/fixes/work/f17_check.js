var input=JSON.parse(process.argv[2]),output;
// What Confirm checks before it posts a document, in Odoo 20's words (account_move._post's validation messages,
// _check_balanced, the line constraints "Missing required account on accountable line." and "The account %(name)s
// (%(code)s) is archived."), all of them at once, and the date its items are booked on (account_move._compute_date and
// _get_accounting_date with a monthly sequence). With mode "draft", only the date: the workflow that keeps a draft's
// Accounting Date in step with its Invoice Date.
// For ledger.py: "Confirm one document" and "Invoicing - The Accounting Date follows the Invoice Date".
// Offline cases: node nocoly/build/ledger_confirm_check.js
//
// In: mode ("confirm" or "draft"), type (Type's label), state and name (its Status and Number), partner (the id of its
//     Customer / Vendor, empty when none), total (its Total),
//     inv, acc (Invoice Date, Accounting Date), today (now), products (its product lines, at most 200), noacc (of them
//     without an Account), lcode, lname (the accounts its product lines have that are archived: Code and Account Name,
//     one of each per line, by Sequence, through the line's look-ups; a get-multiple's columns, so JSON arrays in the
//     same order. Archived is decided in that search, as a tick box does not reach a code step);
//     bank (the title of its Recipient Bank, empty when none), bankon and banktrust (that account's Active and Trust
//     Bank Account: a tick box reaches a code step as "1.0");
//     for a journal entry, items, itemsnoacc, debit, credit (its journal items: how many, without an account, and
//     their sums).
// Out: refusal (every reason it cannot be posted, one per line; empty when it can), date and year (when it is booked),
//      changed ("yes" when that is not its Accounting Date now).
//
// Another currency (Odoo 20 account_move.py: _post on an inactive currency, _check_invoice_currency_rate,
// _compute_invoice_currency_rate; res_currency.py _get_rates). In: cur (the currency's code; empty or MYR: ringgit),
// cactive (its Active, "1.0" or "1" when ticked), rate (the document's Currency Rate, ringgit for one unit), rbefore
// (the last rate before its Invoice Date, today without one) and rfirst (the currency's earliest rate).
// Out, more: rate (the Currency Rate as typed; when it is empty, the last rate before the date, else the earliest, else
// 1 as Odoo), ratechanged ("yes" when it is to be written), norate ("yes" when the currency has no rate at all).
// With mode "exchange": date alone, of an exchange difference's entry: In acc (the later date of the two items it
// comes from), the locks. Odoo dates it as a bill's entry is dated, in a journal numbered by the month, never before acc.
//
// Lock dates (lockdates.py; Odoo 20 company.py _get_violated_lock_dates and _format_lock_dates, account_move.py
// _get_accounting_date, _check_fiscal_lock_dates and _get_lock_date_message, account_move_line.py _check_tax_lock_date).
// In: glock, tlock, slock, plock, hlock (the company's Global, Tax Return, Sales, Purchase and Hard lock dates, each
//     locking its day and every day before), hastax (how many of its lines or items carry a tax; or any text), jtype
//     (its journal's Type, when the document's own type does not say: a journal entry, a payment's entry).
// Confirm never refuses a date: a date under a lock moves to the first one its journal's numbering allows, and only
// a date still locked after that is refused. Out, more: moved ("yes" when a lock moved the date).
// With mode "draft", out: notice (Odoo's warning on a draft dated under a lock, with the date it will get).
// With mode "locked" (In, more: exchange, set on an entry that books an exchange difference): refusal, for what changes a posted entry (Reset to Draft, Cancel), and the notice it
//     would show as a draft: In state, acc.
// With mode "entry": date alone, for an entry that is posted as it is made (a payment's): In acc (its date).
// With mode "hard": what a saved Hard Lock Date needs. In: hlock (as saved), kept (the one before).
//     Out: act ("back" with message: it was emptied or moved back; "check": drafts in the period are to be counted;
//     "" when it did not change), message, drafts (the message when drafts remain).
function str(v) {
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' || s === '[]' ? '' : s;
}
function num(v) { var n = parseFloat(str(v)); return isNaN(n) ? 0 : n; }
function list(v) {   // a get-multiple's column: a JSON array in text (an all-empty one may come as '')
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') {
    try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) {}
  }
  return [s];
}
// Odoo 20 _post checks every line's account before anything else (account_move_line._check_constrains_account_id_journal_id,
// called first for each move) and stops at the first archived one: "The account %(name)s (%(code)s) is archived."
// Here each archived account of the product lines is named once, in the lines' order. The search found the lines
// (ledger.py, *Its lines on an archived account*); one whose look-ups are not filled yet is not among them.
// Odoo 20 _post: an archived recipient bank account, and one of the company (money coming in) that nobody trusted yet.
function on(v) { return num(v) === 1 || str(v).toLowerCase() === 'true'; }
function recipientBank(inbound) {
  var out = [], name = str(input.bank);
  if (!name) return out;
  if (!on(input.bankon)) out.push('The recipient bank account linked to this invoice is archived. So you cannot confirm the invoice.');
  if (inbound && !on(input.banktrust)) {
    out.push('The company bank account (' + name + ') linked to this invoice is not trusted. Double-check that it is yours or correct ' +
             'the number, and tick Trust Bank Account to trust it.');
  }
  return out;
}
function archived() {
  var code = list(input.lcode), name = list(input.lname), seen = {}, out = [];
  for (var i = 0; i < code.length; i++) {
    var c = str(code[i]);
    if (!c || seen[c]) continue;
    seen[c] = 1;
    out.push('The account ' + str(name[i]) + ' (' + c + ') is archived.');
  }
  return out;
}
function ymd(v) {
  var m = str(v).match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
}
function iso(d) { return d ? d.toISOString().slice(0, 10) : ''; }

function dmy(d) { var t = iso(d); return t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4); }
var LOCKS = [['fiscalyear', 'fiscalyear_lock_date', 'Global Lock Date', 'glock'],
             ['tax', 'tax_lock_date', 'Tax Return Lock Date', 'tlock'],
             ['sale', 'sale_lock_date', 'Sales Lock Date', 'slock'],
             ['purchase', 'purchase_lock_date', 'Purchase Lock date', 'plock'],
             ['hard', 'hard_lock_date', 'Hard Lock Date', 'hlock']];
// The locks of `which` that the day `d` falls under, the earliest first (then by Odoo's field name).
function violated(d, which) {
  var out = [];
  if (!d) return out;
  for (var i = 0; i < LOCKS.length; i++) {
    var lock = ymd(input[LOCKS[i][3]]);
    if (which[LOCKS[i][0]] && lock && d.getTime() <= lock.getTime()) out.push({day: lock, field: LOCKS[i][1], label: LOCKS[i][2]});
  }
  out.sort(function (x, y) {
    return x.day.getTime() - y.day.getTime() || (x.field < y.field ? -1 : x.field > y.field ? 1 : 0);
  });
  return out;
}
function info(v) {   // "Global Lock Date (31/12/2025) and Hard Lock Date (31/12/2025)"
  var parts = [];
  for (var i = 0; i < v.length; i++) parts.push(v[i].label + ' (' + dmy(v[i].day) + ')');
  if (parts.length < 3) return parts.join(' and ');
  return parts.slice(0, -1).join(', ') + ', and ' + parts[parts.length - 1];
}
var SALE = {'Customer Invoice': 1, 'Customer Credit Note': 1, 'Sales Receipt': 1};
var PURCHASE = {'Vendor Bill': 1, 'Vendor Credit Note': 1, 'Purchase Receipt': 1};
var RECEIPT = {'Sales Receipt': 1, 'Purchase Receipt': 1};
var type = str(input.type), draft = str(input.mode) === 'draft';
var now = new Date(), today = ymd(input.today) || new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
var inv = ymd(input.inv), acc = ymd(input.acc);

var jtype = str(input.jtype), YEARLY = {'Sales': 1, 'Cash': 1, 'Bank': 1, 'Credit Card': 1}, MONTHLY = {'Purchase': 1, 'Miscellaneous': 1};
if (!YEARLY[jtype] && !MONTHLY[jtype]) jtype = '';
var saleJournal = jtype ? jtype === 'Sales' : !!SALE[type], purchaseJournal = jtype ? jtype === 'Purchase' : !!PURCHASE[type];
var yearly = jtype ? !!YEARLY[jtype] : !!SALE[type];     // sales, bank and cash journals number by the year, the others by the month
var hasTax = str(input.hastax) !== '' && str(input.hastax) !== '0' && !(num(input.hastax) === 0 && /^[\d.\-]+$/.test(str(input.hastax)));
var ALL = {fiscalyear: 1, tax: hasTax, sale: saleJournal, purchase: purchaseJournal, hard: 1};
function monthEnd(d) { return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)); }
function yearEnd(d) { return new Date(Date.UTC(d.getUTCFullYear(), 11, 31)); }
function later(x, y) { return x.getTime() > y.getTime() ? x : y; }
function earlier(x, y) { return x.getTime() < y.getTime() ? x : y; }
// Odoo 20 _get_accounting_date: under a lock the date starts from the day after the latest lock it falls under. A sale
// document keeps its date when no lock holds it, else takes today or the end of that year (of that month when its
// journal numbers by the month), whichever is earlier. Anything else: the end of the date's month (year) once that
// month (year) is over, else the later of the date and today.
function accounting(d, viol, saleDoc) {
  if (viol.length) d = new Date(viol[viol.length - 1].day.getTime() + 86400000);
  if (saleDoc) return !viol.length ? d : earlier(today, yearly ? yearEnd(d) : monthEnd(d));
  if (yearly) return today.getUTCFullYear() > d.getUTCFullYear() ? yearEnd(d) : later(d, today);
  return today.getUTCFullYear() * 12 + today.getUTCMonth() > d.getUTCFullYear() * 12 + d.getUTCMonth() ? monthEnd(d) : later(d, today);
}
// What refuses a posted entry on the day `d`: the fiscal locks first, then the tax lock when it carries a tax.
function lockRefusal(d) {
  var f = violated(d, {fiscalyear: 1, sale: saleJournal, purchase: purchaseJournal, hard: 1});
  if (f.length) return 'You cannot add/modify entries prior to and inclusive of: ' + info(f) + '.';
  var t = hasTax ? violated(d, {tax: 1, hard: 1}) : [];
  if (t.length) {
    return 'The operation is refused as it would impact an already issued tax statement. Please change the journal ' +
           'entry date or the following lock dates to proceed: ' + info(t) + '.';
  }
  return '';
}
var mode = str(input.mode), date, moved = '', notice = '';
if (draft) {
  // a sale document keeps its Invoice Date, even under a lock; a bill's date is moved on the draft already
  date = SALE[type] ? inv || acc : PURCHASE[type] && inv ? accounting(inv, violated(inv, ALL), false) : acc;
  var base = date || today, under = violated(base, ALL);
  if (under.length) {
    notice = 'The date is being set prior to: ' + info(under) + '. The Journal Entry will be accounted on ' +
             dmy(accounting(base, under, !!SALE[type])) + ' upon posting.';
  }
} else {
  date = SALE[type] ? inv || today : PURCHASE[type] ? acc || (inv ? accounting(inv, [], false) : today) : acc || today;
  var held = violated(date, ALL);
  if (held.length) { date = accounting(inv || date, held, !!SALE[type]); moved = 'yes'; }
}

var ccy = str(input.cur).toUpperCase(), foreign = !!ccy && ccy !== 'MYR' && (!!SALE[type] || !!PURCHASE[type]);
var rate = foreign ? str(input.rate) : '', ratechanged = '', norate = '';
if (foreign && !rate) {
  rate = num(input.rbefore) > 0 ? str(input.rbefore) : num(input.rfirst) > 0 ? str(input.rfirst) : '1';
  norate = num(input.rbefore) > 0 || num(input.rfirst) > 0 ? '' : 'yes';
  ratechanged = 'yes';
}
var why = [], state = str(input.state);
if (!draft && state && state !== 'Draft') {
  // Odoo: "The entry %(name)s (id %(id)s) must be in draft." (here without the id: a record has no short one)
  why.push('The entry ' + (str(input.name) || type) + ' must be in draft.');
} else if (!draft) {
  if (type === 'Journal Entry') {
    if (num(input.items) <= 0) why.push("Even magicians can't post nothing!");
    else {
      if (num(input.itemsnoacc) > 0) why.push('Missing required account on accountable line.');
      if (Math.round(num(input.debit) * 100) !== Math.round(num(input.credit) * 100)) why.push('The entry is not balanced.');
    }
  } else {
    why = why.concat(recipientBank(type === 'Customer Invoice' || type === 'Sales Receipt' || type === 'Vendor Credit Note'));
    // Odoo 20 _post: any invoice, credit note, bill or receipt whose total is below zero, to the sen. Its Total is written some
    // seconds after its lines, so a document made and confirmed at once goes by the sum of its product lines (`lines`)
    var sum = num(input.products) > 0 && str(input.lines) !== '' ? input.lines : input.total;
    if (Math.round(num(sum) * 100) < 0) {
      why.push('You cannot validate an invoice with a negative total amount. You should create a credit note instead. ' +
               'Use the action menu to transform it into a credit note or refund.');
    }
    // ... and a customer or vendor, but not on a receipt: is_sale_document() and is_purchase_document() leave receipts
    // out unless asked to include them
    if (!str(input.partner) && !RECEIPT[type]) {
      why.push(SALE[type] ? "The 'Customer' field is required to validate the invoice.\nYou probably don't want to " +
                            "explain to your auditor that you invoiced an invisible man :)"
                          : "The field 'Vendor' is required, please complete it to validate the Vendor Bill.");
    }
    if (PURCHASE[type] && !inv) why.push('The Bill/Refund date is required to validate this document.');
    if (num(input.products) <= 0) why.push("Even magicians can't post nothing!");
    else {
      // ours: what the steps behind this one can read of a document's lines (hundred.py). Odoo has no such limit.
      if (num(input.products) > 200) {
        why.push('This document has ' + num(input.products) + ' product lines. A document can have up to 200 lines: ' +
                 'split it into smaller ones.');
      }
      if (num(input.noacc) > 0) why.push('Missing required account on accountable line.');
      why = why.concat(archived());
    }
    if (foreign) {
      if (!(num(input.cactive) > 0)) why.push('You cannot validate a document with an inactive currency: ' + ccy);
      if (norate) why.push('There is no exchange rate for ' + ccy + '. Add one under Currency Rates, or type the Currency Rate.');
      else if (!(num(rate) > 0)) why.push('The currency rate must be strictly positive.');
    }
  }
}
// Odoo 20 sequence_mixin.py _constrains_date_sequence: a number that names a year belongs to a day of that year. Odoo asks the user to clear the number of a document that was
// posted, reset to draft and moved into another year, and gives it one of that year when it is posted again. Here the number is only shown, so confirming does both: `keeps` is the
// number the document keeps, empty when it takes a new one (27 Dec 2026).
var numbered = !draft && date && /\/((?:19|20)\d\d)\/[^\/]*\d$/.exec(str(input.name));
var keeps = str(input.name) === 'Draft' || (numbered && numbered[1] !== String(date.getUTCFullYear())) ? '' : str(input.name);
// a date that is still locked after the move (a lock set in the future) is refused, as Odoo's check after the write
if (!draft && !why.length && lockRefusal(date)) why.push(lockRefusal(date));
output = {refusal: why.join('\n'), date: iso(date), year: date ? String(date.getUTCFullYear()) : '',
          changed: date && iso(date) !== iso(acc) ? 'yes' : '', moved: moved, notice: notice,
          rate: rate, ratechanged: ratechanged, norate: norate, keeps: keeps, before: str(input.name)};
if (mode === 'exchange') {
  var x = acc || today;
  jtype = 'Miscellaneous'; yearly = false;
  output = {date: iso(later(accounting(x, violated(x, {fiscalyear: 1, hard: 1}), false), x))};
}
if (mode === 'locked') {
  var b2 = acc || today, u2 = violated(b2, ALL), free = !(state === 'Posted' && acc && lockRefusal(acc));
  output = {refusal: str(input.exchange) ? 'You cannot reset to draft an exchange difference journal entry.' : free ? '' : lockRefusal(acc),
            notice: u2.length ? 'The date is being set prior to: ' + info(u2) + '. The Journal Entry will be accounted on ' +
                                dmy(accounting(b2, u2, !!SALE[type])) + ' upon posting.' : ''};
}
if (mode === 'entry') {
  // In also: edate, estate (the entry the payment already has). A posted entry stays on its date while the payment's
  // date is the one it was booked for, and while it sits under a lock date: what is locked does not move.
  var e = acc || today, he = violated(e, ALL), ed = ymd(input.edate);
  var booked = he.length ? accounting(e, he, false) : e;
  if (ed && str(input.estate) === 'Posted' && (ed.getTime() === e.getTime() || violated(ed, ALL).length)) booked = ed;
  output = {date: iso(booked)};
}
if (mode === 'hard') {
  var hnew = ymd(input.hlock), kept = ymd(input.kept), act = '', message = '';
  if (kept && !hnew) { act = 'back'; message = 'The Hard Lock Date cannot be removed.'; }
  else if (kept && hnew.getTime() < kept.getTime()) { act = 'back'; message = 'A new Hard Lock Date must be posterior (or equal) to the previous one.'; }
  else if (hnew && (!kept || hnew.getTime() !== kept.getTime())) act = 'check';
  output = {act: act, message: message,
            drafts: 'There are still draft entries in the period you want to hard lock. You should either post or delete them.'};
}

// The lines of a document that Credit Note, Create Invoice and the like make come one after the other, under load over half a minute.
// Confirmed in that time it was posted with the lines there were (27 Dec 2026: 20 of 40). In: making (Lines Being Made, x_lines_busy:
// since when; emptied when all lines are there), moment (now). A mark older than an hour is one of a run that failed and no longer counts.
(function () {
  function at(v) { var m = String(v === undefined || v === null ? '' : v).match(/(\d{4})\D(\d{1,2})\D(\d{1,2})\D+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : 0; }
  var mark = String(input.making === undefined || input.making === null ? '' : input.making).trim(), a = at(mark), b = at(input.moment);
  if (!mark || String(input.mode) !== 'confirm' || (a && b && b - a > 3600000)) return;
  output.refusal = 'The lines of this document are still being made. Look at it again in a moment, then confirm it.';
})();

console.log(JSON.stringify(output));