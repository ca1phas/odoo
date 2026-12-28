// The journal entry of one payment, as Odoo 20 keeps it (account_payment.py: _prepare_move_lines_per_type,
// _generate_journal_entry, action_post / action_draft / action_cancel / action_reject; account_move.py button_draft,
// button_cancel). For matching.py's sub-process "Invoicing Sub - Book one payment". Offline cases:
// node nocoly/build/payment_entry_check.js
//
// A payment that is Paid or Reconciled has a posted entry in its journal, numbered and dated as the payment, with
// - the liquidity item: the payment method's Outstanding Account, debited when money comes in, credited when it goes out;
// - the write-off items: the early payment discount's (the document's Early Discount Lines) or one difference booked
//   by Mark as fully paid (Write-off Account, Amount, Label);
// - the counterpart: the receivable or payable of the document it pays (else the customer's or vendor's, else the
//   company's), for what balances the rest.
// Each reads "<method>: <memo>" (the method alone with no memo), is dated and due on the payment's date and carries
// the commercial partner. A draft payment's entry is a draft (its matches kept); a cancelled payment's entry is
// cancelled and its matches removed, or deleted when it was a draft; a rejected payment's entry is left as it is.
//
// A payment in another currency (it is made in its document's): its amount, and a difference written off, are turned into
// ringgit at the rate of its own date; the early payment discount's lines keep the ringgit of the document, and what
// the two rates make between them is a line of its own (account_move.py
// _get_invoice_counterpart_amls_for_early_payment_discount). The counterpart balances both columns.
//
// In (text):
//   cur curkey rate cround                                 the payment's currency: its code (empty or MYR: ringgit), its
//                                                          Record ID, ringgit for one unit on the payment's date, its
//                                                          Rounding Factor; without a rate up to that day, rfirst (its
//                                                          earliest rate), else drate (the rate of the document it pays)
//   xloss xgain                                            the company's exchange loss and gain account keys
//   xamtc xcur                                             of its entry's items: In Currency, its Currency's code
//   status number date amount ptype partner_type memo     the payment: Status, Number, Date, Amount, Payment Type
//                                                          (Send / Receive), Partner Type (Customer / Vendor), Memo
//   method macc                                            its payment method's name and Outstanding account key
//   pid cid prec ppay crec cpay corec copay                its customer or vendor's id; that contact's company id
//                                                          (empty when it has none); their receivable and payable keys;
//                                                          the company's
//   first dacc                                             the first document it pays (its id; empty when it pays
//                                                          none) and the account key of its receivable or payable —
//                                                          not read without the document: the search behind it then
//                                                          finds some other document's item
//   woacc woamt wolabel early elines                       Write-off Account key, Amount (what was not paid: above
//                                                          zero when less was paid) and Label; Early Discount (ticked:
//                                                          '1'); the first document's Early Discount Lines
//   entry estate ename                                     its journal entry's id, Status and Number (empty when it has none)
//   xid xacc xdebit xcredit xname                          that entry's items (get-multiple columns; not read
//                                                          without the entry, for the same reason)
//   xlines                                                 a payment the company made for an expense (expensebook.py): what it
//                                                          paid, booked in place of the receivable or payable
//                                                          (hr_expense.py _prepare_payments_vals): a JSON list of name,
//                                                          account, balance, tax, taxes, grids, base, in ringgit
// Out: act ('make', 'rewrite', 'post', 'draft', 'cancel', 'delete', 'none'), items (the items to write for make and
//      rewrite, every value text), count, partner (the commercial partner's id), error ('' unless it is refused),
//      total (the sum of those items' debits, the entry's Total; '' when nothing is written); amountmyr (Amount in
//      ringgit; '' in ringgit, or when it is not worked out). In another currency each item also carries amtc and cur, '' in ringgit.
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
function money(x) { return R(x).toFixed(2); }
// The currency's own rounding. In ringgit C() is R().
var ccy = str(input.cur).toUpperCase(), foreign = !!ccy && ccy !== 'MYR';
var unit = foreign && num(input.cround) > 0 ? num(input.cround) : 0.01;
function C(x) {   // Odoo's float_round to the currency's rounding factor
  if (!x) return 0;
  var inv = unit < 1 ? Math.round(1 / unit) : 0, n = inv ? x * inv : x / unit;
  var r = Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50));
  return (inv ? r / inv : r * unit) || 0;
}
function moneyC(x) { return C(x).toFixed(Math.max(2, unit < 1 ? Math.ceil(Math.log(1 / unit) / Math.LN10 - 1e-9) : 0)); }
var rate = foreign ? num(input.rate) || num(input.rfirst) || num(input.drate) : 1;
function M(x) { return foreign ? R(x * rate) : R(x); }
function day(v) { var m = str(v).match(/(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }
function at(a, i) { return i < a.length ? a[i] : ''; }
// early: the payment's Record ID when it takes the early discount, from a search on its tick box (a tick box does not
// reach a code step as ticked); '1' or '0' in the offline cases
function ticked(v) { return ['', '0', 'false', 'no'].indexOf(str(v).toLowerCase()) < 0; }

var status = str(input.status), entry = str(input.entry), estate = str(input.estate), errors = [];
var act = 'none', items = [], amountmyr = '';
var partner = str(input.cid) || str(input.pid);

function work() {
  var inbound = str(input.ptype) === 'Receive', amount = C(num(input.amount));
  var macc = str(input.macc);
  if (foreign && !(rate > 0)) { errors.push('The currency rate must be strictly positive.'); return []; }
  if (foreign && !str(input.curkey)) { errors.push('The currency ' + ccy + ' could not be read.'); return []; }
  if (!macc) {
    errors.push("You can't create a new payment without an outstanding payments/receipts account set either on the " +
                'company or the ' + (str(input.method) || 'No Payment Method') + ' payment method in the journal.');
    return [];
  }
  var customer = str(input.partner_type) !== 'Vendor';
  var dest = str(input.first) ? str(input.dacc) : '';
  if (!dest) {
    var own = str(input.cid) ? (customer ? str(input.crec) : str(input.cpay)) : (customer ? str(input.prec) : str(input.ppay));
    dest = (partner ? own : '') || (customer ? str(input.corec) : str(input.copay));
  }
  var bought = list(input.xlines).filter(function (l) { return l && typeof l === 'object' && str(l.account); });
  if (!dest && !bought.length) {
    errors.push('No receivable or payable account was found for this payment.');
    return [];
  }
  var label = (str(input.method) || 'No Payment Method') + (str(input.memo) ? ': ' + str(input.memo) : '');
  var date = day(input.date);
  var liquidityC = inbound ? amount : -amount, liquidity = M(liquidityC);
  if (foreign) amountmyr = money(Math.abs(liquidity));
  var writeoffs = [];
  if (bought.length) {
    bought.forEach(function (l) {
      writeoffs.push({name: str(l.name), account: str(l.account), balance: R(num(l.balance)), amtc: R(num(l.balance)),
                      tax: str(l.tax), taxes: str(l.taxes), grids: str(l.grids), base: str(l.base), due: '', kind: str(l.tax) ? 'Tax' : ''});
    });
  } else if (ticked(input.early) && str(input.elines)) {
    list(input.elines).forEach(function (l) {
      if (typeof l === 'string') { try { l = JSON.parse(l); } catch (e) { l = null; } }
      if (!l || !str(l.account)) return;
      writeoffs.push({name: str(l.name), account: str(l.account), balance: R(num(l.balance)), amtc: foreign ? C(num(l.amtc)) : R(num(l.balance)),
                      tax: str(l.tax), taxes: str(l.taxes), grids: str(l.grids), due: ''});
    });
    // what the discount is worth on the payment's date, less what it was worth on the document's
    var openC = 0, openM = 0;
    writeoffs.forEach(function (w) { openC += w.amtc; openM += w.balance; });
    var exchange = foreign && writeoffs.length ? R(M(C(openC)) - R(openM)) : 0;
    if (exchange) {
      var xacc = exchange > 0 ? str(input.xloss) : str(input.xgain);
      if (!xacc) {
        errors.push("You should configure the '" + (exchange > 0 ? 'Loss' : 'Gain') + " Exchange Rate Account' in your " +
                    'company settings, to manage automatically the booking of accounting entries related to differences ' +
                    'between exchange rates.');
        return [];
      }
      writeoffs.push({name: 'Early Payment Discount (Exchange Difference)', account: xacc, balance: exchange, amtc: 0,
                      tax: '', taxes: '', grids: '', due: ''});
    }
  } else if (C(num(input.woamt)) !== 0) {
    if (!str(input.woacc)) {
      errors.push('Post Difference In is required to mark the document as fully paid.');
      return [];
    }
    var wo = C(num(input.woamt));
    writeoffs.push({name: str(input.wolabel) || 'Write-Off', account: str(input.woacc), balance: M(inbound ? wo : -wo),
                    amtc: inbound ? wo : -wo, tax: '', taxes: '', grids: '', due: ''});
  }
  var spread = 0, spreadC = 0;
  writeoffs.forEach(function (w) { spread += w.balance; spreadC += w.amtc; });
  var lines = [{name: label, account: macc, balance: liquidity, amtc: liquidityC, tax: '', taxes: '', grids: '', due: date},
               {name: label, account: dest, balance: R(-liquidity - spread), amtc: C(-liquidityC - spreadC), tax: '', taxes: '', grids: '', due: date}]
              .concat(writeoffs);
  if (bought.length && !lines[1].balance && !lines[1].amtc) lines.splice(1, 1);
  return lines.map(function (l, i) {
    return {name: l.name, date: date, partner: partner, account: l.account, debit: money(l.balance > 0 ? l.balance : 0),
            credit: money(l.balance < 0 ? -l.balance : 0), due: l.due, kind: l.kind || 'Product', tax: l.tax, taxes: l.taxes,
            grids: l.grids, base: l.base || '', seq: String(10 * (i + 1)), amtc: foreign ? moneyC(l.amtc) : '', cur: foreign ? str(input.curkey) : ''};
  });
}

function same(want) {
  var xid = list(input.xid), xacc = list(input.xacc), xd = list(input.xdebit), xc = list(input.xcredit), xn = list(input.xname);
  var xa = list(input.xamtc), xu = list(input.xcur);
  var have = xid.map(function (id, i) {
    return [str(at(xacc, i)), money(num(at(xd, i))), money(num(at(xc, i))), str(at(xn, i)),
            foreign ? moneyC(num(at(xa, i))) : num(at(xa, i)) ? 'another currency' : '', str(at(xu, i)).toUpperCase()].join('|');
  }).sort();
  var got = want.map(function (l) { return [l.account, l.debit, l.credit, l.name, l.amtc, foreign ? ccy : ''].join('|'); }).sort();
  return JSON.stringify(have) === JSON.stringify(got);
}

// Posting gives the entry the payment's number. An entry that was made before the payment had one (it was confirmed while
// the run for its draft was still at work: E2E-FIN-B12, 28 Dec 2026) stands without it: it is posted once more, with the number.
function unnumbered() { var n = str(input.number); return !!n && n !== 'Draft' && n !== str(input.ename); }

if (status === 'Paid' || status === 'Reconciled') {
  items = work();
  if (errors.length) act = 'none';
  else if (!entry) act = 'make';
  else if (!same(items)) act = 'rewrite';
  else if (estate !== 'Posted' || unnumbered()) act = 'post';
  if (act === 'post' || act === 'none') items = [];
} else if (status === 'Draft') {
  if (entry && estate !== 'Draft') act = 'draft';
} else if (status === 'Canceled') {
  if (entry && estate === 'Draft') act = 'delete';
  else if (entry && estate !== 'Cancelled') act = 'cancel';
}
var debits = 0;
items.forEach(function (l) { debits += num(l.debit); });
output = {act: act, items: items, count: String(items.length), partner: partner, error: errors.join('\n'), total: items.length ? money(debits) : '',
          amountmyr: errors.length ? '' : amountmyr};
