// A document's lines, from both ends. HAP hands a code step at most a hundred records of one search (more and the run
// fails), so a document's lines come from two searches: the first hundred in their order, as before (input.x), and the
// last hundred in the opposite order (input.x_2). This puts them together, each line once by its record id, in their
// order, back into input.x: the code below then reads up to two hundred lines as if one search had found them. With up to
// a hundred lines nothing is touched. (hundred.py puts this in front of a step's own code; offline cases: both_check.js.)
// BOTH.key is the input that holds the record ids, BOTH.lists every input that has a column of the lines, BOTH.count the
// input that says how many lines there are. It is looked at only when both searches came back full with no line in common,
// the one case in which lines can be missing (a count read while lines are being saved may be behind): when there are more,
// the run stops here rather than go on with some of them; with BOTH.tell it goes on and BOTH.problem says so, for a step
// that has a way of its own to report it.
var BOTH = {"key": "lid", "lists": ["lid", "lname", "lqty", "lsub", "ltot", "lacc", "lprod", "ltax", "lseq"], "count": "", "tell": false};
(function () {
  function cells(v) {
    if (v === undefined || v === null) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    var s = String(v).trim();
    if (!s) return [];
    if (s.charAt(0) === '[') {
      try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {}
    }
    return [s];
  }
  var FULL = 100, first = cells(input[BOTH.key]), last = cells(input[BOTH.key + '_2']), seen = {}, rest = [], i;
  for (i = 0; i < first.length; i++) if (String(first[i] || '')) seen[String(first[i])] = 1;
  for (i = last.length - 1; i >= 0; i--) {
    if (String(last[i] || '') && !seen[String(last[i])]) { seen[String(last[i])] = 1; rest.push(i); }
  }
  if (rest.length) {
    BOTH.lists.forEach(function (name) {
      var a = cells(input[name]), b = cells(input[name + '_2']), all = [], k;
      for (k = 0; k < first.length; k++) all.push(k < a.length ? a[k] : '');
      for (k = 0; k < rest.length; k++) all.push(rest[k] < b.length ? b[rest[k]] : '');
      input[name] = JSON.stringify(all);
    });
  }
  var read = first.length + rest.length, count = BOTH.count ? parseInt(String(input[BOTH.count] || ''), 10) : NaN;
  if (first.length >= FULL && rest.length >= FULL && count > read) {
    BOTH.problem = 'Only ' + read + ' of its ' + count + ' lines could be read. A document can have up to 200 lines.';
    if (!BOTH.tell) throw new Error(BOTH.problem);
  }
})();
// == the step's own script ==
// The journal items of one confirmed invoice, credit note, bill or receipt, as Odoo 20 writes them at posting
// (account_move._sync_dynamic_lines; plan/posting-odoo20.md, the implementation notes). For ledger.py's sub-process
// "Invoicing Sub - Book one document". Offline cases: node nocoly/build/ledger_post_check.js
//
// EMS books what the document prints: each product line's stored Subtotal, and its Total less its Subtotal as its tax,
// so the ledger equals the printed invoice to the sen. A line's tax is shared out over its percentage taxes in their
// order, each R(base x rate) and the last one what is left (Odoo rounds per line, half up, in Malaysia). A line's
// account is already mapped by the fiscal position (Account Mapping on the lines); the receivable or payable is
// mapped here.
//
// Another currency (Odoo 20 account_tax.py _add_tax_details_in_base_line, account_payment_term.py _compute_terms): the
// lines' amounts are in the document's currency. Each product item, and each line's share of a tax, is turned into ringgit
// at the document's rate and rounded on its own; the receivable or payable is what balances them, so its ringgit can be a
// few sen from Total x rate. An installment is its percentage of both totals, each rounded, and the last takes the rest.
//
// In (text; a get-multiple's column arrives as a JSON array of strings, one per record, in the same order):
//   rstep rhow                                     its Cash Rounding Method's Rounding Precision and Rounding Method
//   cur curkey rate cround                         the document's currency: its code (empty or MYR: ringgit, and the
//                                                  others are not read), its Record ID, the document's Currency Rate
//                                                  (ringgit for one unit) and the currency's Rounding Factor
//   type payref ref inv acc due terms fpos today   the document: Type's label, Payment Reference, Customer Reference,
//                                                  Invoice Date, Accounting Date, Due Date, the id of its Payment Terms
//                                                  (empty when it has none), Fiscal Position ID, now
//   pid prec ppay                                  the customer or vendor: its id, Receivable key, Payable key
//   cid crec cpay                                  its company, read through its Company: empty when it has none (a
//                                                  code step refuses a Relation as an input, so ids and keys come in)
//   corec copay                                    the company's Default Receivable and Payable Account keys
//   lid lname lqty lsub ltot lacc lprod ltax lseq  the product lines, by Sequence: id, Label, Quantity, Subtotal,
//                                                  Total, Account key, Product key, Tax ids, Sequence; lcount their count
//   tid tname tcomp tamt tseq tbg tg trbg trg tacc tracc   every tax: id, Tax Name, Tax Computation, Amount, Sequence,
//                                                  Base Tax Grids, Tax Grids, Refund Base Tax Grids, Refund Tax Grids,
//                                                  Tax Account key, Refund Tax Account key
//   tlval tlamt tlafter tldelay tlnext             the payment terms' lines in the order they were made (Odoo's id
//                                                  order): Value, Due, After, Delay Type, Days on the next month
//   fapos fasrc fadst                              every fiscal position's account mapping
//   epd epct edays emode                           the payment terms' Early Discount (ticked: '1'), Discount %,
//                                                  Discount Days and Reduced tax (its label)
//   closs cgain                                    the company's Cash Discount Loss and Gain keys
//   kid kacc kdue kdebit kcredit                   its journal items still matched from an earlier confirmation: id,
//                                                  Account key, Due Date, Debit, Credit; and kamtc, kcur: In Currency
//                                                  and the code of its Currency
//   doc rid rd rc rde rce                          the document's id; its matches: id, Debit key, Credit key, Debit
//                                                  entry key, Credit entry key
// Out: items (one object per journal item, every value text), count, error ('' when the items were worked out),
//      debit, credit (their sums), date; and the early payment discount, when the terms give one: edate (the last day
//      it may be taken), eamount (what is then due) and elines (the journal items the payment's entry books for it,
//      a JSON list; Odoo 20's _get_invoice_counterpart_amls_for_early_payment_discount_per_payment_term_line); kept (how
//      many matched items stay); drop (the matched items that changed: [{id}]), dcount; pairs (the document with each
//      document a dropped item was matched with: [{doc, with, item, mode}]), pcount; untaxedmyr, taxmyr, totalmyr (the
//      document's Untaxed, Tax and Total in ringgit, as booked), mdiff (that Total less the Total as printed; '' in ringgit). In another currency: each item also carries amtc (its
//      amount in that currency, debit less credit) and cur (the currency's Record ID), both '' in ringgit; eamount is in
//      the document's currency, and each of elines has amtc beside its ringgit balance.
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
function num(v) { var n = parseFloat(str(v)); return isNaN(n) ? 0 : n; }
// Odoo's float_round(x, 0.01), half up with its epsilon (tools/float_utils.py)
function R(x) {
  if (!x) return 0;
  var n = x * 100;
  var r = Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50));
  return r / 100 || 0;
}
function money(x) { return R(x).toFixed(2); }
// The document's currency. In ringgit C() is R() and M() leaves an amount as it is, so both columns are the same.
var ccy = str(input.cur).toUpperCase(), foreign = !!ccy && ccy !== 'MYR';
var rate = foreign ? num(input.rate) : 1, unit = foreign && num(input.cround) > 0 ? num(input.cround) : 0.01;
function C(x) {   // Odoo's float_round to the currency's rounding factor
  if (!x) return 0;
  var inv = unit < 1 ? Math.round(1 / unit) : 0, n = inv ? x * inv : x / unit;
  var r = Math.sign(n) * Math.round(Math.abs(n) + Math.pow(2, Math.log2(Math.abs(n)) - 50));
  return (inv ? r / inv : r * unit) || 0;
}
function moneyC(x) { return C(x).toFixed(Math.max(2, unit < 1 ? Math.ceil(Math.log(1 / unit) / Math.LN10 - 1e-9) : 0)); }
function M(x) { return foreign ? R(x * rate) : R(x); }
// An amount in the document's currency as its cash rounding method rounds it (Odoo account.cash.rounding, round());
// with no method it stays as it is.
function cash5(x) {
  var step = num(input.rstep), how = str(input.rhow);
  if (!(step > 0)) return x;
  var q = Math.round(Math.abs(x) / step * 1e6) / 1e6, n = how === 'Up' ? Math.ceil(q) : how === 'Down' ? Math.floor(q) : Math.floor(q + 0.5);
  return (x < 0 ? -1 : 1) * C(n * step) || 0;
}
function ymd(v) {
  var m = str(v).match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
}
function iso(d) { return d ? d.toISOString().slice(0, 10) : ''; }
function ids(v) {   // a line's Tax ids: a JSON array in text, or ids separated by commas
  var s = str(typeof v === 'string' ? v : JSON.stringify(v));
  if (!s) return [];
  if (s.charAt(0) === '[') { try { return JSON.parse(s).map(str).filter(Boolean); } catch (e) {} }
  return s.split(',').map(str).filter(Boolean);
}
function tags(v) { return str(v).split(',').map(str).filter(Boolean); }
function at(a, i) { return i < a.length ? a[i] : ''; }

var KNOWN = {'Days after invoice date': 'days_after', 'Days after end of month': 'days_after_end_of_month',
             'Days after end of next month': 'days_after_end_of_next_month',
             'Days end of month on the': 'days_end_of_month_on_the'};
// Odoo 20 account.payment.term.line._get_due_date
function dueOn(ref, kind, n, on) {
  var y = ref.getUTCFullYear(), m = ref.getUTCMonth(), d = ref.getUTCDate();
  if (kind === 'days_after_end_of_month') return new Date(Date.UTC(y, m + 1, n));
  if (kind === 'days_after_end_of_next_month') return new Date(Date.UTC(y, m + 2, n));
  if (kind === 'days_end_of_month_on_the') {
    var x = new Date(Date.UTC(y, m, d + n)), xy = x.getUTCFullYear(), xm = x.getUTCMonth();
    if (on <= 0) return new Date(Date.UTC(xy, xm + 1, 0));
    var last = new Date(Date.UTC(xy, xm + 2, 0)).getUTCDate();
    return new Date(Date.UTC(xy, xm + 1, Math.min(on, last)));
  }
  return new Date(Date.UTC(y, m, d + n));
}

var SALE = {'Customer Invoice': 1, 'Customer Credit Note': 1, 'Sales Receipt': 1};
var PURCHASE = {'Vendor Bill': 1, 'Vendor Credit Note': 1, 'Purchase Receipt': 1};
var INBOUND = {'Customer Invoice': 1, 'Vendor Credit Note': 1, 'Sales Receipt': 1};   // direction_sign -1
var REFUND = {'Customer Credit Note': 1, 'Vendor Credit Note': 1};
var type = str(input.type), errors = [];
var sale = !!SALE[type], dsign = INBOUND[type] ? -1 : 1, refund = !!REFUND[type];
if (!sale && !PURCHASE[type]) errors.push('Only an invoice, credit note, bill or receipt is booked from its lines.');
if (foreign && !(rate > 0)) errors.push('The currency rate must be strictly positive.');
if (foreign && !str(input.curkey)) errors.push('The currency ' + ccy + ' could not be read, so its journal items were not written.');

var now = ymd(input.today) || new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
var date = ymd(input.acc) || ymd(input.inv) || now;

// The commercial partner (the company of a contact that has one) and its receivable or payable, else the company's.
var hasCompany = !!str(input.cid);
var partner = hasCompany ? str(input.cid) : str(input.pid);
var termAccount = sale ? (hasCompany ? str(input.crec) : str(input.prec)) || str(input.corec)
                       : (hasCompany ? str(input.cpay) : str(input.ppay)) || str(input.copay);
var fpos = str(input.fpos);
if (fpos && termAccount) {
  var fp = list(input.fapos), fs = list(input.fasrc), fd = list(input.fadst);
  for (var f = 0; f < fp.length; f++) {
    if (str(fp[f]) === fpos && str(at(fs, f)) === termAccount && str(at(fd, f))) termAccount = str(at(fd, f));
  }
}
if (!termAccount) errors.push('No receivable or payable account was found for this customer or vendor, nor for the company.');

// Every tax, by id. A tick box comes as "1" or "1.0".
function yes(v) { return /^(1(\.0+)?|true)$/i.test(str(v)); }
var TAX = {}, tid = list(input.tid);
for (var t = 0; t < tid.length; t++) {
  TAX[str(tid[t])] = {id: str(tid[t]), name: str(at(list(input.tname), t)), comp: str(at(list(input.tcomp), t)),
                      amt: num(at(list(input.tamt), t)), seq: num(at(list(input.tseq), t)), pos: t,
                      bg: at(list(input.tbg), t), g: at(list(input.tg), t), rbg: at(list(input.trbg), t),
                      rg: at(list(input.trg), t), aff: yes(at(list(input.taff), t)), aby: yes(at(list(input.taby), t)), acc: str(at(list(input.tacc), t)), racc: str(at(list(input.tracc), t))};
}

// Product lines and their taxes.
var lid = list(input.lid), lname = list(input.lname), lqty = list(input.lqty), lsub = list(input.lsub);
var ltot = list(input.ltot), lacc = list(input.lacc), lprod = list(input.lprod), ltax = list(input.ltax);
var lseq = list(input.lseq), lcount = parseInt(str(input.lcount), 10);
if (!isNaN(lcount) && lcount > lid.length) {
  errors.push('Only ' + lid.length + ' of its ' + lcount + ' product lines could be read, so its journal items were not written.');
}
// epd: the terms' Record ID when they give an early discount, from a search on the tick box (a tick box does not
// reach a code step as ticked); '1' or '0' in the offline cases
var MODE = {'On early payment': 'included', 'Never': 'excluded', 'Always (upon invoice)': 'mixed'};
var pct = num(input.epct) / 100, epdOn = ['', '0', 'false', 'no'].indexOf(str(input.epd).toLowerCase()) < 0;
// Reduced tax "Always (upon invoice)": the discount is off the tax base at once (Odoo account_move_line,
// _compute_epd_needed). Each account and its taxes get two items that cancel out, the one off the base with the taxes
// and their grids, the other without. The lines' Total has the lower tax already.
var off = epdOn && MODE[str(input.emode)] === 'mixed' ? pct : 0, cuts = {}, cutOrder = [];
var items = [], groups = {}, order = [], missing = 0;
for (var i = 0; i < lid.length; i++) {
  var baseC = C(num(at(lsub, i))), tax = C(num(at(ltot, i)) - baseC), account = str(at(lacc, i));   // in its currency
  var base = M(baseC);                                                                              // in ringgit
  if (!account) missing++;
  var lineTaxes = [], unknown = [];
  ids(at(ltax, i)).forEach(function (id) { if (TAX[id]) lineTaxes.push(TAX[id]); else unknown.push(id); });
  lineTaxes.sort(function (a, b) { return a.seq - b.seq || (b.aff ? 1 : 0) - (a.aff ? 1 : 0) || a.pos - b.pos; });
  var baseTags = [];
  lineTaxes.forEach(function (x) {
    tags(refund ? x.rbg : x.bg).forEach(function (g) { if (baseTags.indexOf(g) < 0) baseTags.push(g); });
  });
  items.push({name: str(at(lname, i)), account: account, balance: dsign * base, amtc: dsign * baseC, kind: 'Product', tax: '', base: '',
              taxes: lineTaxes.map(function (x) { return x.id; }).concat(unknown).join(','), grids: baseTags.join(', '),
              product: str(at(lprod, i)), qty: str(at(lqty, i)), seq: str(at(lseq, i)) || String(i + 1), due: ''});
  // the line's tax, shared out over its percentage taxes (EMS's formulas count only those)
  var share = lineTaxes.filter(function (x) { return x.comp === 'Percentage' && x.amt !== 0; });
  if (!share.length && tax !== 0) share = lineTaxes.filter(function (x) { return x.amt !== 0; });
  if (tax !== 0 && !share.length) {
    errors.push('The line "' + str(at(lname, i)) + '" carries tax but no tax it could be booked to.');
    continue;
  }
  var cutTaxes = off ? lineTaxes.filter(function (x) { return x.comp !== 'Fixed'; }) : [];
  if (cutTaxes.length) {
    var ctags = [], cids = cutTaxes.map(function (x) { return x.id; }).join(',');
    cutTaxes.forEach(function (x) { tags(refund ? x.rbg : x.bg).forEach(function (g) { if (ctags.indexOf(g) < 0) ctags.push(g); }); });
    var ckey = account + '|' + cids;
    if (!cuts[ckey]) { cuts[ckey] = {account: account, taxes: cids, grids: ctags.join(', '), balance: 0, amtc: 0}; cutOrder.push(ckey); }
    cuts[ckey].balance += dsign * base;
    cuts[ckey].amtc += dsign * baseC;
  }
  // a tax that affects the base of the next ones raises it (Odoo account_tax.py, _propagate_extra_taxes_base), and its
  // own item then carries those taxes and their base grids
  var left = tax, raised = 0, raisedM = 0;
  for (var k = 0; k < share.length; k++) {
    var x = share[k], amount = k === share.length - 1 ? C(left) : C((baseC * (1 - off) + (x.aby ? raised : 0)) * x.amt / 100);
    left = C(left - amount);
    var tacc = (refund ? x.racc : x.acc) || account, own = tags(refund ? x.rg : x.g), after = x.aff ? share.slice(k + 1).filter(function (y) { return y.aby; }) : [];
    after.forEach(function (y) { tags(refund ? y.rbg : y.bg).forEach(function (g) { if (own.indexOf(g) < 0) own.push(g); }); });
    var ttags = own.join(', '), next = after.map(function (y) { return y.id; }).join(',');
    var key = x.id + '|' + tacc + '|' + ttags + (next ? '|' + next : '');
    if (!groups[key]) { groups[key] = {tax: x, account: tacc, grids: ttags, taxes: next, balance: 0, amtc: 0, base: 0}; order.push(key); }
    groups[key].balance += dsign * M(amount);
    groups[key].amtc += dsign * amount;
    groups[key].base += dsign * (base * (1 - off) + (x.aby ? raisedM : 0));
    if (x.aff) { raised += amount; raisedM += M(amount); }
  }
}
if (missing) errors.push('Missing required account on accountable line.');
if (!lid.length) errors.push("Even magicians can't post nothing!");
cutOrder.forEach(function (key) {
  var g = cuts[key], cutM = R(g.balance * off), cutC = C(g.amtc * off), what = 'Early Payment Discount (' + R(off * 100) + '%)';
  if (cutM === 0 && cutC === 0) return;
  [-1, 1].forEach(function (sign) {
    items.push({name: what, account: g.account, balance: sign * cutM, amtc: sign * cutC, kind: 'Product', tax: '', base: '',
                taxes: sign < 0 ? g.taxes : '', grids: sign < 0 ? g.grids : '', product: '', qty: '', seq: '9000', due: ''});
  });
});
order.forEach(function (key) {
  var g = groups[key];
  if (R(g.balance) === 0 && C(g.amtc) === 0) return;    // Odoo drops a tax line that comes to nothing
  items.push({name: g.tax.name, account: g.account, balance: R(g.balance), amtc: C(g.amtc), kind: 'Tax', tax: g.tax.id,
              base: money(g.base), taxes: g.taxes, grids: g.grids, product: '', qty: '', seq: '10000', due: ''});
});

// The receivable or payable: what balances the rest, one line per installment of the payment terms.
var total = 0, totalC = 0, myr = {Product: 0, Tax: 0};
items.forEach(function (it) { total += it.balance; totalC += it.amtc; myr[it.kind] += dsign * it.balance; });
total = R(-total);
totalC = C(-totalC);
var vals = list(input.tlval), parts = [];
var terms = str(input.terms) ? vals.length : 0;   // with no terms the search drops its condition: ignore it
var ref = ymd(input.inv) || date;
if (terms) {
  var amts = list(input.tlamt), after = list(input.tlafter), delay = list(input.tldelay), next = list(input.tlnext);
  var residual = total, residualC = totalC, perMyr = total ? Math.abs(totalC / total) : 0;   // the document's own rate
  for (var p = 0; p < terms; p++) {
    var amount, amountC, value = num(at(amts, p));
    if (p === terms - 1) { amount = R(residual); amountC = C(residualC); }
    else if (str(vals[p]) === 'Fixed') {
      amountC = -dsign * C(value);
      amount = foreign ? (perMyr ? -dsign * R(value / perMyr) : 0) : amountC;
    } else { amount = R(total * (value / 100)); amountC = C(totalC * (value / 100)); }   // Odoo: total * (value / 100.0)
    if (p < terms - 1) {   // each installment can be paid in cash; the last one takes the rest (Odoo _compute_terms)
      var coins = cash5(amountC);
      if (C(coins - amountC) !== 0) { amountC = coins; amount = foreign ? (perMyr ? R(coins / perMyr) : 0) : coins; }
    }
    residual -= amount;
    residualC -= amountC;
    var kind = KNOWN[str(at(delay, p))] || 'days_after', on = parseInt(str(at(next, p)), 10);
    parts.push({date: iso(dueOn(ref, kind, parseInt(str(at(after, p)), 10) || 0, isNaN(on) ? 1 : on)), amount: amount, amtc: amountC});
  }
} else {
  parts.push({date: iso(ymd(input.due) || ymd(input.inv) || date), amount: total, amtc: totalC});
}
var byDate = {}, byDateC = {}, dates = [];
parts.forEach(function (q) {
  if (!(q.date in byDate)) { byDate[q.date] = byDateC[q.date] = 0; dates.push(q.date); }
  byDate[q.date] += q.amount;
  byDateC[q.date] += q.amtc;
});
dates.sort();
var payref = str(input.payref), cref = str(input.ref), label = '';
if (payref && cref && payref !== cref) label = cref + ' - ' + payref;
else if (payref) label = payref;
else if ((type === 'Vendor Bill' || type === 'Vendor Credit Note' || type === 'Purchase Receipt') && cref) label = cref;
dates.forEach(function (d, n) {
  items.push({name: terms > 1 ? (label + ' installment #' + (n + 1)).replace(/^\s+/, '') : label, account: termAccount,
              balance: R(byDate[d]), amtc: C(byDateC[d]), kind: 'Payment Term', tax: '', base: '', taxes: '', grids: '', product: '', qty: '',
              seq: '12000', due: d});
});

var debit = 0, credit = 0;
var out = items.map(function (it) {
  var b = R(it.balance);
  debit += b > 0 ? b : 0;
  credit += b < 0 ? -b : 0;
  return {name: it.name, date: iso(date), partner: partner, account: it.account, debit: money(b > 0 ? b : 0),
          credit: money(b < 0 ? -b : 0), due: it.due, kind: it.kind, tax: it.tax, base: it.base, taxes: it.taxes,
          grids: it.grids, product: it.product, qty: it.qty, seq: it.seq,
          amtc: foreign ? moneyC(it.amtc) : '', cur: foreign ? str(input.curkey) : ''};
});
if (R(debit - credit) !== 0) errors.push('The entry is not balanced.');

// A document reset to draft keeps its matches (Odoo 20's button_draft), so its matched items were not taken off the
// books: each stays when a new receivable or payable item is the same (account, due date, debit and credit), and that
// one is not written again. One that changed goes, and its matches with it (`drop`); the documents it was matched with
// follow once the new items are written (`pairs`, for "Invoicing Sub - Match a document" through a relay).
var kid = list(input.kid), kacc = list(input.kacc), kdue = list(input.kdue), kde = list(input.kdebit), kcr = list(input.kcredit);
var kam = list(input.kamtc), kcu = list(input.kcur);
var kept = 0, drop = [], dropped = {};
kid.forEach(function (id, i) {
  id = str(id);
  if (!id) return;
  var amt = num(at(kam, i));                        // an item in ringgit has none
  var want = [str(at(kacc, i)), iso(ymd(at(kdue, i))), money(num(at(kde, i))), money(num(at(kcr, i))),
              foreign ? moneyC(amt) : amt ? 'another currency' : '', str(at(kcu, i)).toUpperCase()].join('|');
  for (var j = 0; j < out.length; j++) {
    var o = out[j];
    if (o.kind === 'Payment Term' && [o.account, o.due, o.debit, o.credit, o.amtc, foreign ? ccy : ''].join('|') === want) {
      out.splice(j, 1);
      kept++;
      return;
    }
  }
  drop.push({id: id});
  dropped[id] = 1;
});
var self = str(input.doc), pairs = [], paired = {};
var mid = list(input.rid), md = list(input.rd), mc = list(input.rc), mde = list(input.rde), mce = list(input.rce);
mid.forEach(function (x, i) {
  if (!str(x) || (!dropped[str(at(md, i))] && !dropped[str(at(mc, i))])) return;
  var de = str(at(mde, i)), ce = str(at(mce, i)), other = de === self ? ce : de;
  if (other === self) other = '';
  if (paired[other]) return;
  paired[other] = 1;
  pairs.push({doc: self, 'with': other, item: '', mode: 'follow'});
});

// The early payment discount (Odoo 20: account_payment_term._compute_terms, the move's
// _get_invoice_counterpart_amls_for_early_payment_discount_per_payment_term_line). Only on an invoice, bill or receipt
// whose terms have one line and an early discount. Each product line is taxed again on its Subtotal less the
// discount, as a refund: the base's difference goes to the cash discount account (Loss when money comes in, Gain when
// it goes out, mapped by the fiscal position), with the line's taxes and their refund base grids when the tax is
// reduced; each tax's difference goes to its refund account and grids. The rounding left over goes to the base line
// with the highest balance, so the lines add up to the term's balance less its discounted balance.
var EPD_TYPES = {'Customer Invoice': 1, 'Sales Receipt': 1, 'Vendor Bill': 1, 'Purchase Receipt': 1};
var edate = '', eamount = '', elines = [];
if (!errors.length && EPD_TYPES[type] && terms === 1 && epdOn && pct > 0) {
  var mode = MODE[str(input.emode)] || 'included';
  var termBalance = R(byDate[dates[0]]), termC = C(byDateC[dates[0]]), untaxed = 0, untaxedC = 0;
  items.forEach(function (it) { if (it.kind === 'Product') { untaxed -= it.balance; untaxedC -= it.amtc; } });
  untaxed = R(untaxed);
  untaxedC = C(untaxedC);
  var discountBalance = mode === 'included' ? R(termBalance * (1 - pct)) : R(termBalance - untaxed * pct);
  var discountC = mode === 'included' ? C(termC * (1 - pct)) : C(termC - untaxedC * pct);
  var coinsC = cash5(discountC);
  if (C(coinsC - discountC) !== 0) { discountBalance = foreign ? (termC ? R(coinsC * termBalance / termC) : 0) : coinsC; discountC = coinsC; }
  var d0 = ref, days = parseInt(str(input.edays), 10) || 0;
  edate = iso(new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate() + days)));
  eamount = moneyC(Math.abs(discountC));                  // a payment is made in the document's currency
  var cash = INBOUND[type] ? str(input.closs) : str(input.cgain);
  if (fpos && cash) {
    var fp2 = list(input.fapos), fs2 = list(input.fasrc), fd2 = list(input.fadst);
    for (var f2 = 0; f2 < fp2.length; f2++) {
      if (str(fp2[f2]) === fpos && str(at(fs2, f2)) === cash && str(at(fd2, f2))) cash = str(at(fd2, f2));
    }
  }
  if (!cash) errors.push('No cash discount account is set on the company, so the early payment discount cannot be booked.');
  var reduced = mode === 'included', withTaxes = false;
  for (var q = 0; q < lid.length; q++) if (ids(at(ltax, q)).length) withTaxes = true;
  var needTax = reduced && withTaxes;
  var bases = {}, baseOrder = [], taxDelta = {}, taxOrder = [];
  for (var j = 0; j < lid.length; j++) {
    var sub = C(num(at(lsub, j))), cut = C(sub * (1 - pct));
    var its = [];
    ids(at(ltax, j)).forEach(function (id) { if (TAX[id] && TAX[id].comp !== 'Fixed') its.push(TAX[id]); });
    its.sort(function (a, b) { return a.seq - b.seq || a.pos - b.pos; });
    var btags = [];
    its.forEach(function (x) { tags(x.rbg).forEach(function (g) { if (btags.indexOf(g) < 0) btags.push(g); }); });
    var bkey = needTax ? its.map(function (x) { return x.id; }).join(',') + '|' + btags.join(', ') : '';
    if (!bases[bkey]) {
      bases[bkey] = {name: 'Early Payment Discount', account: cash, balance: 0, amtc: 0, tax: '',
                     taxes: needTax ? its.map(function (x) { return x.id; }).join(',') : '',
                     grids: needTax ? btags.join(', ') : ''};
      baseOrder.push(bkey);
    }
    bases[bkey].balance += dsign * R(M(cut) - M(sub));
    bases[bkey].amtc += dsign * C(cut - sub);
    if (!needTax) continue;
    // the tax this line booked (as above: shared out over its percentage taxes) against the tax on the cut base
    var lineTax = C(num(at(ltot, j)) - sub), shared = its.filter(function (x) { return x.comp === 'Percentage' && x.amt !== 0; });
    var rest = lineTax;
    for (var k2 = 0; k2 < shared.length; k2++) {
      var x2 = shared[k2], was = k2 === shared.length - 1 ? C(rest) : C(sub * x2.amt / 100);
      rest = C(rest - was);
      var now2 = C(cut * x2.amt / 100), tacc2 = x2.racc || x2.acc || str(at(lacc, j)), tg2 = tags(x2.rg).join(', ');
      var tkey = x2.id + '|' + tacc2 + '|' + tg2;
      if (!taxDelta[tkey]) {
        taxDelta[tkey] = {name: 'Early Payment Discount (' + x2.name + ')', account: tacc2, balance: 0, amtc: 0, tax: x2.id,
                          taxes: '', grids: tg2};
        taxOrder.push(tkey);
      }
      taxDelta[tkey].balance += dsign * R(M(now2) - M(was));
      taxDelta[tkey].amtc += dsign * C(now2 - was);
    }
  }
  var lines = baseOrder.map(function (k) { return bases[k]; }).concat(taxOrder.map(function (k) { return taxDelta[k]; }));
  lines.forEach(function (l) { l.balance = R(l.balance); l.amtc = C(l.amtc); });
  var spread = 0, spreadC = 0;
  lines.forEach(function (l) { spread += l.balance; spreadC += l.amtc; });
  var leftOver = R(R(termBalance - discountBalance) - R(spread)), leftOverC = C(C(termC - discountC) - C(spreadC));
  var biggest = null;                                     // Odoo: the highest amount in the document's currency
  baseOrder.forEach(function (k) { if (!biggest || bases[k].amtc > biggest.amtc) biggest = bases[k]; });
  if (biggest) { biggest.balance = R(biggest.balance + leftOver); biggest.amtc = C(biggest.amtc + leftOverC); }
  elines = lines.filter(function (l) { return R(l.balance) !== 0 || C(l.amtc) !== 0; }).map(function (l) {
    var e = {name: l.name, account: l.account, balance: money(l.balance), tax: l.tax, taxes: l.taxes, grids: l.grids};
    if (foreign) e.amtc = moneyC(l.amtc);
    return e;
  });
}
output = {items: errors.length ? [] : out, count: String(errors.length ? 0 : out.length), error: errors.join('\n'),
          debit: money(debit), credit: money(credit), date: iso(date), edate: errors.length ? '' : edate,
          eamount: errors.length ? '' : eamount, elines: errors.length || !elines.length ? '' : JSON.stringify(elines),
          kept: String(errors.length ? 0 : kept), drop: errors.length ? [] : drop,
          dcount: String(errors.length ? 0 : drop.length), pairs: errors.length ? [] : pairs,
          pcount: String(errors.length ? 0 : pairs.length), untaxedmyr: errors.length ? '' : money(myr.Product),
          taxmyr: errors.length ? '' : money(myr.Tax), totalmyr: errors.length ? '' : money(-dsign * total),
          mdiff: errors.length || !foreign ? '' : money(-dsign * total - Math.abs(totalC))};
