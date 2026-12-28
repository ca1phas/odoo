// The matches of one document with another, and what then follows on both, as Odoo 20 does them (account_move_line.py
// reconcile: _optimize_reconciliation_plan, _prepare_reconciliation_amls, _prepare_reconciliation_single_partial,
// _get_installments_data; account_move.py _compute_payment_state, _is_eligible_for_early_payment_discount;
// wizard/account_payment_register.py _get_total_amounts_to_pay). For matching.py's shared sub-process "Invoicing Sub -
// Match a document". Offline cases: node nocoly/build/match_plan_check.js
//
// Matching ('match'): the open items of document A on its receivable or payable account and those of document B on the
// same account (only `item` when it is given) are taken in order of due date (the date when none), then balance, B's
// first as Odoo lists the payment's or the original's lines first; debits and credits are paired in that order, each
// match for the smaller of what is left on the two. Both documents must be posted; otherwise both are only followed.
// In another currency (account_move_line.py _prepare_reconciliation_single_partial and
// _prepare_exchange_difference_move_vals): only items of the same currency are matched. A match is for the smaller of what is
// left in that currency; in ringgit it is the smaller of what that amount is worth at each item's own rate (its In Currency
// over its balance). What an item matched in full still has in ringgit, or what it is worth above the match when it is
// matched in part, is an exchange difference: an entry of its own in the exchange journal, on the item's account
// against the exchange loss or gain account, matched with the item, so that its two residuals close together. Two amounts
// that differ by no more than their rounding make none. Payment Status, Last Payment Date and Amount to Pay go by what is left
// in the document's currency.
// Following ('follow'): nothing is matched; both documents' figures are worked out again from their matches.
// The night's run ('night', 19 Dec 2026): as following. It goes over every unpaid document one by one, so each notes only
// its own lists of credits and debits (`everyone` '0'); after a match or an edit, every open document of the same customer
// or vendor does ('1').
//
// For each of A and B that is an invoice, credit note, bill or receipt: Payment Status (Paid when nothing is left and a
// payment or a bank transaction took part, or when nothing is left at all; Reversed when only credit notes, or credit notes and journal
// entries, took part; Partially Paid when something is matched; otherwise Not Paid; Not Paid when it is neither posted
// nor a draft with a total), Last Payment Date (the date of the latest payment or bank transaction matched) and Amount to Pay (what Pay
// proposes today: the discounted amount while the early payment discount holds, otherwise the overdue instalments,
// else the next one). `achanged` / `bchanged` say whether any of them moves.
//
// In (text; a get-multiple's column arrives as a JSON array, one entry per record, in the same order):
//   mode item today                       'match', 'follow' or 'night'; one item of B to match (empty: every open one); now
//   a anum atype astatus apay atotal      document A: id, Number, Type, Status, Payment number (not empty when it is a
//   apstate alast aamt adisc adiscamt     payment's entry), Total, Payment Status, Last Payment Date, Amount to Pay,
//                                         Discount Date, Discounted Amount
//   aid adisp astat adate adue adebit acredit amatch   A's items on the account: id, Display Type, Status, Date,
//                                                      Due Date, Debit, Credit, Matching #
//   b … bcredit                           the same for document B (b empty: there is none)
//   rid rd rc ramt rde rce rdo rco rdd rcd   the matches either document takes part in (two searches, read as one):
//   sid sd sc samt sde sce sdo sco sdd scd   id, Debit key, Credit key, Amount, Debit entry key, Credit entry key,
//                                            Debit origin, Credit origin, Debit date, Credit date
//   aamtc acur bamtc bcur                 A's and B's items: In Currency (debit less credit) and the code of its Currency
//                                         (both empty in ringgit)
//   rdamt rcamt sdamt scamt               the matches' amounts in the debit's and the credit's currency (empty in ringgit)
//   ccode ckey cround                     the currencies in use: code, Record ID, Rounding Factor
//   acc apartner bpartner                 the account the items are on; the partner of A's and of B's items (keys)
//   xjournal xloss xgain                  the company's exchange journal, loss and gain accounts (keys)
//   afpos bfpos fapos fasrc fadst         A's and B's fiscal position; every fiscal position's account mapping
//   keys                                  Payment Status's option keys by label (a JSON object)
// Out: partials (the matches to record: debit, credit, amount, date, ddate, cdate, dentry, centry, entries (both, with
//      a comma), dorigin, corigin, name; every value text), pcount; for A and B: astate astatekey alast aamt achanged,
//      the same with b; n1 … n4: the matching numbers A's and B's items carry, B's first: the groups whose numbers may
//      move, read again by number ('-' when none; `more` '1' when there are more than four); everyone; second (is there
//      another document at all?); error. In another currency each match also carries damtc, camtc, adj (damtc
//      less amount) and cur (the currency's Record ID), all '' in ringgit, and
//      exchanges (xcount) holds one entry to make per match with a difference: debit, credit (that match's items), date (the
//      later of their dates: ledger_confirm.js mode "exchange" gives the day it is booked on), ref, partner, total,
//      lines (the entry's items, a JSON list, as payment_entry.js writes them) and fixes (the matches to make with
//      them, a JSON list: debit and credit, one of them empty for the entry's item number `line`, amount, damtc, camtc).
//      plink, pentry, pdoc: what the document's list of payments does (pay_names.js): one of the two is a payment's entry (pentry), the
//      other an invoice, credit note, bill or receipt (pdoc); 'on' when a match stands between them after this run, 'off' when none
//      does although one was taken off (mode 'follow') and the payment is posted or cancelled: Odoo 20 lets a cancelled payment go of its
//      documents, account_move.py button_cancel, account_partial_reconcile.py unlink (KNW-B41). Mode 'match' never says 'off', and a
//      payment that is a draft again goes on naming what it is to pay.
//   with                                  the id the other document was asked for: B is read only when it is that one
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
function day(v) { var m = str(v).match(/(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }
// The currencies: an item without one, or in MYR, is in ringgit.
var ROUND = {MYR: 0.01}, KEY = {};
(function () {
  var c = list(input.ccode), k = list(input.ckey), r = list(input.cround);
  c.forEach(function (x, i) {
    x = str(x).toUpperCase();
    if (!x || x === 'MYR') return;
    KEY[x] = i < k.length ? str(k[i]) : '';
    ROUND[x] = (i < r.length ? num(r[i]) : 0) || 0.01;
  });
})();
function code(v) { return str(v).toUpperCase() || 'MYR'; }
function C(x, c) {   // Odoo's float_round to the currency's rounding factor
  if (!x) return 0;
  var unit = ROUND[c] || 0.01, inv = unit < 1 ? Math.round(1 / unit) : 0, n = inv ? x * inv : x / unit;
  var r = Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50));
  return (inv ? r / inv : r * unit) || 0;
}
function moneyC(x, c) {
  var unit = ROUND[c] || 0.01;
  return C(x, c).toFixed(Math.max(2, unit < 1 ? Math.ceil(Math.log(1 / unit) / Math.LN10 - 1e-9) : 0));
}
function at(a, i) { return i < a.length ? a[i] : ''; }

var INVOICE_TYPES = ['Customer Invoice', 'Customer Credit Note', 'Vendor Bill', 'Vendor Credit Note', 'Sales Receipt',
                     'Purchase Receipt'];
var EPD_TYPES = ['Customer Invoice', 'Sales Receipt', 'Vendor Bill', 'Purchase Receipt'];
var mode = str(input.mode) || 'match', today = day(input.today), errors = [];

function doc(p) {
  return {id: str(input[p]), num: str(input[p + 'num']), type: str(input[p + 'type']), status: str(input[p + 'status']),
          pay: str(input[p + 'pay']), jtype: str(input[p + 'jtype']), total: R(num(input[p + 'total'])), pstate: str(input[p + 'pstate']),
          last: day(input[p + 'last']), amt: money(num(input[p + 'amt'])), disc: day(input[p + 'disc']),
          discamt: num(input[p + 'discamt']),
          partner: str(input[p + 'partner']), fpos: str(input[p + 'fpos'])};
}
// an entry a bank transaction made (a journal entry in a bank, cash or credit card journal) counts as a payment, as Odoo's
// statement lines do (account_move.py _compute_payment_state: has_st_line) — round 2, 21 Dec 2026, on the user's word
function origin(d) { return d.pay ? 'Payment' : d.type === 'Journal Entry' && /\b(Bank|Cash|Credit Card)\b/.test(d.jtype) ? 'Bank Statement' : d.type; }
function items(p, d) {
  if (!d.id) return [];
  var id = list(input[p + 'id']), disp = list(input[p + 'disp']), st = list(input[p + 'stat']), dt = list(input[p + 'date']),
      due = list(input[p + 'due']), de = list(input[p + 'debit']), cr = list(input[p + 'credit']), mt = list(input[p + 'match']),
      am = list(input[p + 'amtc']), cu = list(input[p + 'cur']);
  return id.map(function (x, i) {
    var balance = R(num(at(de, i)) - num(at(cr, i))), c = code(at(cu, i));
    return {id: str(x), disp: str(at(disp, i)), stat: str(at(st, i)), date: day(at(dt, i)), due: day(at(due, i)),
            balance: balance, cur: c, amtc: c === 'MYR' ? balance : C(num(at(am, i)), c), number: str(at(mt, i)), doc: d};
  }).filter(function (x) { return x.id; });
}
var recs = [], seen = {};
['r', 's'].forEach(function (p) {
  var id = list(input[p + 'id']), keys = ['d', 'c', 'amt', 'damt', 'camt', 'de', 'ce', 'do', 'co', 'dd', 'cd'], cols = {};
  keys.forEach(function (k) { cols[k] = list(input[p + k]); });
  id.forEach(function (x, i) {
    x = str(x);
    if (!x || seen[x]) return;
    seen[x] = 1;
    recs.push({id: x, d: str(at(cols.d, i)), c: str(at(cols.c, i)), amt: R(num(at(cols.amt, i))),
               damt: num(at(cols.damt, i)), camt: num(at(cols.camt, i)), de: str(at(cols.de, i)),
               ce: str(at(cols.ce, i)), dorigin: str(at(cols['do'], i)), corigin: str(at(cols.co, i)),
               ddate: day(at(cols.dd, i)), cdate: day(at(cols.cd, i))});
  });
});

var A = doc('a'), B = doc('b');
// with no other document the search for it (its condition left out when empty) returns some record: not B
if (str(input['with']) !== B.id) B = {id: '', num: '', type: '', status: '', pay: '', jtype: '', total: 0, pstate: '', last: '', amt: '',
                                       disc: '', discamt: 0, partner: '', fpos: ''};
var aItems = items('a', A), bItems = B.id ? items('b', B) : [];
var all = bItems.concat(aItems);

// What is left of each item: m in ringgit, c in its currency (the same figure for an item in ringgit).
function residuals(list_) {
  var res = {};
  all.forEach(function (x) { res[x.id] = {m: x.balance, c: x.amtc, cur: x.cur}; });
  list_.forEach(function (r) {
    var d = res[r.d], c = res[r.c];
    if (d) { d.m = R(d.m - r.amt); d.c = C(d.c - (d.cur === 'MYR' ? r.amt : r.damt), d.cur); }
    if (c) { c.m = R(c.m + r.amt); c.c = C(c.c + (c.cur === 'MYR' ? r.amt : r.camt), c.cur); }
  });
  return res;
}

// ── the plan ──────────────────────────────────────────────────────────────────────────────────────────────────────────
var partials = [], exchanges = [], closed = [];     // closed: the exchange entries' matches with the items
if (A.id && A.id === B.id) errors.push('A document cannot be matched with itself.');
// only two posted documents are matched; otherwise both are followed
if (mode === 'match' && !errors.length && A.id && B.id && A.status === 'Posted' && B.status === 'Posted') {
  var left = residuals(recs);
  var want = str(input.item);
  var cands = all.filter(function (x) {
    if (x.stat !== 'Posted' || (!left[x.id].m && !left[x.id].c)) return false;
    // of a journal entry only what it owes or is owed, not another item it has on that account: an expense an employee paid
    // on a vendor's bill moves the debt from the one to the other in one entry (hr_expense.py, by partner)
    if (x.doc === A && A.type === 'Journal Entry' && !A.pay && x.disp !== 'Payment Term') return false;
    return x.doc !== B || !want || x.id === want;
  });
  var order = cands.map(function (x, i) { return {x: x, i: i}; });
  order.sort(function (p, q) {
    var dp = p.x.due || p.x.date, dq = q.x.due || q.x.date;
    if (dp !== dq) return dp < dq ? -1 : 1;
    if (p.x.cur !== q.x.cur) return p.x.cur < q.x.cur ? -1 : 1;
    if (p.x.amtc !== q.x.amtc) return p.x.amtc - q.x.amtc;
    if (p.x.balance !== q.x.balance) return p.x.balance - q.x.balance;
    return p.i - q.i;
  });
  cands = order.map(function (o) { return o.x; });
  var kinds = [];
  cands.forEach(function (x) { if (kinds.indexOf(x.cur) < 0) kinds.push(x.cur); });
  kinds.forEach(function (c) {
    pairUp(cands.filter(function (x) { return x.cur === c && (x.balance > 0 || x.amtc > 0); }),
           cands.filter(function (x) { return x.cur === c && (x.balance < 0 || x.amtc < 0); }), c, left);
  });
  if (!partials.length && kinds.length > 1) {
    var sides = {d: 0, c: 0};
    cands.forEach(function (x) { sides[x.balance > 0 || x.amtc > 0 ? 'd' : 'c'] = 1; });
    if (sides.d && sides.c) errors.push('These are in different currencies (' + kinds.join(', ') + '), so they cannot be matched.');
  }
  if (exchanges.length) {
    if (!str(input.xjournal)) {
      errors.push("You have to configure the 'Exchange Gain or Loss Journal' in your company settings, to manage " +
                  'automatically the booking of accounting entries related to differences between exchange rates.');
    } else if (!str(input.xloss) || !str(input.xgain)) {
      errors.push("You should configure the '" + (str(input.xloss) ? 'Gain' : 'Loss') + " Exchange Rate Account' in your " +
                  'company settings, to manage automatically the booking of accounting entries related to differences ' +
                  'between exchange rates.');
    }
  }
}
if (errors.length) exchanges = [];

// The debits and the credits of one currency, in order, each match for the smaller of what is left on the two.
function pairUp(debits, credits, c, left) {
  var fx = c !== 'MYR', half = (ROUND[c] || 0.01) / 2;
  var perUnit = function (x) { return x.balance && x.amtc ? Math.abs(x.balance / x.amtc) : 0; };   // its own rate
  var di = 0, ci = 0;
  while (di < debits.length && ci < credits.length) {
    var d = debits[di], k = credits[ci], L = left[d.id], K = left[k.id];
    if (!L.m && !L.c) { di++; continue; }
    if (!K.m && !K.c) { ci++; continue; }
    var amount, inC, fixD = null, fixC = null, dFull, cFull;
    if (fx && L.c && K.c) {
      inC = Math.min(L.c, -K.c);
      dFull = L.c <= -K.c;
      cFull = L.c >= -K.c;
      var worth = function (x, own) {      // what that amount is worth at the item's own rate, and within its rounding
        var r = perUnit(x);
        return {low: R((inC - half) * r), it: Math.min(R(inC * r), own), high: R((inC + half) * r)};
      };
      var wd = worth(d, L.m), wc = worth(k, -K.m);
      amount = Math.min(wd.it, wc.it);
      if (wd.it <= wc.high && wd.it >= wc.low && wc.it <= wd.high && wc.it >= wd.low) {
        amount = wd.it = wc.it = Math.min(L.m, -K.m);
      }
      fixD = {m: dFull ? R(L.m - amount) : Math.max(0, R(wd.it - amount)), c: 0};
      fixC = {m: cFull ? R(K.m + amount) : Math.min(0, R(amount - wc.it)), c: 0};
    } else {                               // ringgit, or an item with nothing left in its currency (an exchange entry's)
      if (!L.m || !K.m) { if (!L.m) di++; if (!K.m) ci++; continue; }
      amount = Math.min(L.m, -K.m);
      inC = fx ? 0 : amount;
      if (fx) {
        fixD = {m: 0, c: L.m <= -K.m ? L.c : 0};
        fixC = {m: 0, c: L.m >= -K.m ? K.c : 0};
      }
    }
    amount = R(amount);
    L.m = R(L.m - amount);
    K.m = R(K.m + amount);
    L.c = C(L.c - inC, c);
    K.c = C(K.c + inC, c);
    var date = d.date > k.date ? d.date : k.date;
    partials.push({debit: d.id, credit: k.id, amount: money(amount), date: date,
                   ddate: d.date, cdate: k.date, dentry: d.doc.id, centry: k.doc.id, entries: d.doc.id + ',' + k.doc.id,
                   dorigin: origin(d.doc),
                   corigin: origin(k.doc), name: d.doc.num + ' – ' + k.doc.num,
                   damtc: fx ? moneyC(inC, c) : '', camtc: fx ? moneyC(inC, c) : '',
                   adj: fx ? money(inC - amount) : '', cur: fx ? KEY[c] || '' : ''});
    var fixes = [];
    if (fixD && (fixD.m || fixD.c)) { fixes.push({x: d, f: fixD}); L.m = R(L.m - fixD.m); L.c = C(L.c - fixD.c, c); }
    if (fixC && (fixC.m || fixC.c)) { fixes.push({x: k, f: fixC}); K.m = R(K.m - fixC.m); K.c = C(K.c - fixC.c, c); }
    if (fixes.length) exchanges.push(exchangeEntry(d, k, date, fixes, c));
    if (!L.m && !L.c) di++;
    if (!K.m && !K.c) ci++;
  }
}
// One exchange difference entry: for each item it closes, a line on the item's account and one on the loss (what is left
// is a debit) or gain account, zero in the currency; and its match with the item.
function exchangeEntry(d, k, date, fixes, c) {
  var lines = [], matches = [], refs = [], total = 0;
  var fp = list(input.fapos), fs = list(input.fasrc), fd = list(input.fadst);
  fixes.forEach(function (o) {
    var x = o.x, m = o.f.m, amt = o.f.c, up = (m || amt) > 0, acc = up ? str(input.xloss) : str(input.xgain);
    for (var i = 0; i < fp.length; i++) {
      if (x.doc.fpos && str(fp[i]) === x.doc.fpos && str(at(fs, i)) === acc && str(at(fd, i))) { acc = str(at(fd, i)); break; }
    }
    if (x.doc.num && refs.indexOf(x.doc.num) < 0) refs.push(x.doc.num);
    var line = function (account, sign) {
      var b = sign * m;
      return {name: 'Currency exchange rate difference', date: date, partner: x.doc.partner, account: account,
              debit: money(b > 0 ? b : 0), credit: money(b < 0 ? -b : 0), due: '', kind: 'Product', tax: '', taxes: '',
              grids: '', seq: String(10 * (lines.length + 1)), amtc: moneyC(sign * amt, c), cur: KEY[c] || ''};
    };
    matches.push({debit: up ? x.id : '', credit: up ? '' : x.id, line: String(lines.length + 1), amount: money(Math.abs(m)),
                  damtc: moneyC(Math.abs(amt), c), camtc: moneyC(Math.abs(amt), c)});
    lines.push(line(str(input.acc), -1));
    lines.push(line(acc, 1));
    total = R(total + Math.abs(m));
    closed.push({id: '', d: up ? x.id : '', c: up ? '' : x.id, amt: Math.abs(m), damt: Math.abs(amt), camt: Math.abs(amt),
                 de: up ? x.doc.id : 'exchange', ce: up ? 'exchange' : x.doc.id,
                 dorigin: up ? origin(x.doc) : 'Journal Entry', corigin: up ? 'Journal Entry' : origin(x.doc),
                 ddate: date, cdate: date});
  });
  return {debit: d.id, credit: k.id, date: date, ref: refs.join(','), partner: d.doc.partner || k.doc.partner,
          total: money(total), lines: JSON.stringify(lines), fixes: JSON.stringify(matches)};
}

// ── what follows on each document ─────────────────────────────────────────────────────────────────────────────────────
var after = recs.concat(partials.map(function (p) {
  return {id: '', d: p.debit, c: p.credit, amt: num(p.amount), damt: num(p.damtc), camt: num(p.camtc), de: p.dentry, ce: p.centry, dorigin: p.dorigin,
          corigin: p.corigin, ddate: p.ddate, cdate: p.cdate};
}), closed);
var leftAfter = residuals(after);

function follow(d, its) {
  if (!d.id || INVOICE_TYPES.indexOf(d.type) < 0) return {state: d.pstate, last: d.last, amt: d.amt, changed: '0'};
  var terms = its.filter(function (x) { return x.disp === 'Payment Term' && x.stat !== 'Cancelled'; });
  if (!terms.length && d.total && d.status !== 'Cancelled') {   // its items were not read: change nothing
    return {state: d.pstate, last: d.last, amt: d.amt, changed: '0'};
  }
  var mine = {};
  terms.forEach(function (x) { mine[x.id] = 1; });
  var counter = [];                     // the matches of its term items with another document's items
  after.forEach(function (r) {
    if (mine[r.d] && r.ce !== d.id) counter.push({origin: r.corigin, date: r.cdate});
    else if (mine[r.c] && r.de !== d.id) counter.push({origin: r.dorigin, date: r.ddate});
  });
  var residual = 0, c = terms.length ? terms[0].cur : 'MYR';
  terms.forEach(function (x) { residual = C(residual + leftAfter[x.id].c, c); });
  var state = 'Not Paid';
  var qualifies = d.status === 'Posted' || (d.status === 'Draft' && d.total);
  if (qualifies) {
    if (!residual) {
      state = 'Paid';
      var paid = counter.some(function (m) { return m.origin === 'Payment' || m.origin === 'Bank Statement'; });
      if (!paid) {
        var kinds = {};
        counter.forEach(function (m) { kinds[m.origin] = 1; });
        var k = Object.keys(kinds).sort().join('|');
        var out = (d.type === 'Customer Invoice' || d.type === 'Sales Receipt') &&
                  (k === 'Customer Credit Note' || k === 'Customer Credit Note|Journal Entry');
        var inn = (d.type === 'Vendor Bill' || d.type === 'Purchase Receipt') &&
                  (k === 'Vendor Credit Note' || k === 'Journal Entry|Vendor Credit Note');
        var misc = (d.type === 'Customer Credit Note' || d.type === 'Vendor Credit Note') && k === 'Journal Entry';
        if (out || inn || misc) state = 'Reversed';
      }
    } else if (counter.length) state = 'Partially Paid';
  }
  var last = '';
  counter.forEach(function (m) { if ((m.origin === 'Payment' || m.origin === 'Bank Statement') && m.date > last) last = m.date; });
  // Amount to Pay, as of today (Odoo's _get_installments_data, _get_total_amounts_to_pay)
  var open = terms.filter(function (x) { return leftAfter[x.id].c; });
  open.sort(function (p, q) {
    var dp = p.due || '9999-12-31', dq = q.due || '9999-12-31';
    if (dp !== dq) return dp < dq ? -1 : 1;
    return p.date < q.date ? -1 : p.date > q.date ? 1 : 0;
  });
  var epd = d.status === 'Posted' && EPD_TYPES.indexOf(d.type) >= 0 && d.disc && d.discamt && (!today || today <= d.disc) &&
            !counter.length && !after.some(function (r) { return mine[r.d] || mine[r.c]; });
  var common = 0, byDefault = epd && open.length ? d.discamt : 0, first = '', cur = '', lastMode = '';
  open.forEach(function (x) {
    var res = leftAfter[x.id].c;
    if (epd) return;
    var due = x.due || x.date;
    if (due < today) { first = cur = 'overdue'; }
    else if (!first) { first = cur = 'next'; }
    else if (cur === 'overdue') { cur = 'next'; }
    if (cur === 'overdue') common += res;
    else if (cur === 'next' && !lastMode) common += res;
    lastMode = cur;
  });
  var amt = money(Math.abs(C(common + byDefault, c)));     // the field holds two places
  var changed = state !== d.pstate || last !== d.last || amt !== d.amt ? '1' : '0';
  return {state: state, last: last, amt: amt, changed: changed};
}
var fa = follow(A, aItems), fb = follow(B, bItems);
var keys = {};
try { keys = JSON.parse(str(input.keys) || '{}'); } catch (e) { keys = {}; }
// the groups whose numbers may move: those of every item of A and B (a group may have lost a match since its number
// was written: a payment cancelled, or written again)
var touched = [];
bItems.concat(aItems).forEach(function (x) {
  if (x.number && x.number !== 'P' && touched.indexOf(x.number) < 0) touched.push(x.number);
});

var P = A.id && A.pay ? A : B.id && B.pay ? B : null, D = P === A ? B : A, plink = '';
if (P && D.id && D !== P && INVOICE_TYPES.indexOf(D.type) >= 0 && !errors.length) {
  var stands = after.some(function (r) { return (r.de === P.id && r.ce === D.id) || (r.de === D.id && r.ce === P.id); });
  plink = stands ? 'on' : mode === 'follow' && P.status !== 'Draft' ? 'off' : '';
}

output = {partials: errors.length ? [] : partials, pcount: String(errors.length ? 0 : partials.length),
          exchanges: exchanges, xcount: String(exchanges.length),
          astate: fa.state, astatekey: keys[fa.state] || '', alast: fa.last, aamt: fa.amt,
          achanged: errors.length ? '0' : fa.changed,
          bstate: fb.state, bstatekey: keys[fb.state] || '', blast: fb.last, bamt: fb.amt,
          bchanged: errors.length ? '0' : fb.changed,
          n1: touched[0] || '-', n2: touched[1] || '-', n3: touched[2] || '-', n4: touched[3] || '-',
          more: touched.length > 4 ? '1' : '0', everyone: mode === 'night' ? '0' : '1', second: B.id ? '1' : '0',
          plink: plink, pentry: plink ? P.id : '', pdoc: plink ? D.id : '',
          error: errors.join('\n')};
