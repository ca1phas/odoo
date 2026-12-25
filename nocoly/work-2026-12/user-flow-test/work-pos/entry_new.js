// What a till session posts, as Odoo 20 does it (point_of_sale/models/pos_session.py _validate_session_accounting,
// _create_session_account_move, _handle_cash_statement_entries, _handle_bank_payment_method_difference,
// try_cash_in_out; pos_payment_method.py _create_payment_line; pos_order.py _generate_pos_order_invoice). For
// posbook.py; offline cases: node nocoly/build/pos_closing_check.js
//
// mode 'line'     In: acc aname (the product's income account), cacc cname (its category's), taxes (the ids of the line's
//                 taxes, 'id,id'), own inc (the rate it was sold at, the part of it that was in the price), tax rate (its
//                 single Tax and that tax's rate, for a line without the others)
//                 Out: stamp, a JSON [account id, account name, tax ids, rate, 1 with tax in the price] kept on the till
//                 line ('' where there is none)
// mode 'method'   In: id name kind (a payment's method)   Out: stamp, a JSON [id, name, kind] kept on the till payment
// mode 'order'    In: lstamp lsub ltax lqty (its lines), lrate (the single Tax's rate, for a stamp of before that has none),
//                 pstamp pamount (its payments), change, total, refund (the order it refunds, '' when none), customer;
//                 round (what rounding the cash added to the total), rname rloss rgain (the shop's rounding method and
//                 its two accounts)
//                 Out: kind ('sale', 'refund', or 'zero' when every line's quantity is 0), figures, a JSON
//                 {g: [[account, name, taxes, rate, base, tax amount]], p: [[method, name, kind, amount, customer]]}:
//                 lines are merged per account and taxes only while the tax of the merged amount is the sum of their
//                 taxes; a seventh value 1 marks an amount that had tax in its price; the change is taken off the
//                 biggest cash payment; r: [method, amount, loss account, gain account] when the cash was rounded
// mode 'batch'    In: figs ids (the orders'), kind, date ('-': the day the session closed, else today), closed (when
//                 the session closed), sid session (the session's id and name),
//                 jdacc jdname (the closing journal's default account), tinv tcrn (the keys of the two document types),
//                 mex min (the keys of Tax Excluded and Tax Included)
//                 Out: count (orders), type, taxmode (Tax Included as soon as one amount had tax in its price: every
//                 price then holds its taxes), date, key, lines [{name, seq, price, account, tax}], lcount, pays
//                 [{method, name, amount, direction, memo, partner, key, date}], pcount, total, error
// mode 'journal'  In: kind, cash mj cj (the shop's cash journal, the method's journal, the closing journal)
//                 Out: journal (the one a till entry is booked in, '-' when there is none)
// mode 'entry'    In: kind ('in', 'out', 'diff', 'open' with the amount as 'counted|expected', 'bank', 'later'),
//                 amount, date ('-': the day the session closed, or opened for 'open', else today), opened closed
//                 (the session's), label, session, mname, jdef jsus
//                 jpro jlos (the journal's accounts), mint (the method's intermediary account), posrec dcid (the
//                 default customer's receivable and id), cust custpar crec cprec corec (the customer, its company,
//                 their receivables and the company's), journal
//                 Out: act ('make' or 'skip'), why, items (two journal items), count, date, ref, partner
// mode 'reversal' In: figs kind name (the order's), cnumber (its closing entry's number), tinv tcrn, mex min, jdacc jdname,
//                 inv (its new invoice), oid, customer, sid (its session), ckey (the closing entry's key)
//                 Out: type, taxmode, ref, key, date, lines, lcount, transfers [{amount, label, key, with2, partner, date, ses, find}],
//                 tcount
// mode 'refuse'   In: numbers states (of the invoices of the session's orders that have one), opts (a JSON
//                 {key: label} of the statuses)
//                 Out: count (of those not posted), message (Odoo's, one invoice a line)
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100; }
function money(x) { var r = R(x); return (r === 0 ? 0 : r).toFixed(2); }
function list(v) {
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = str(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
function label(v) {
  if (v && typeof v === 'object') v = Object.prototype.toString.call(v) === '[object Array]' ? label(v[0]) : v.value;
  var s = str(v);
  if (s.charAt(0) === '[' || s.charAt(0) === '{') { try { return label(JSON.parse(s)); } catch (e) {} }
  return s;
}
function parse(v, otherwise) { try { var j = JSON.parse(str(v)); return j === null || j === undefined ? otherwise : j; } catch (e) { return otherwise; } }
function none(v) { var s = str(v); return s === '-' ? '' : s; }
function today() { return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); }
function day(v) { var m = /(\d{4})-(\d{2})-(\d{2})/.exec(none(v)); return m ? m[0] : today(); }
// The day a document is dated: the one asked for; else the day the session closed (or opened, for its opening count);
// else today.
function dated(asked, stamp) {
  var m = /(\d{4})-(\d{2})-(\d{2})/;
  var a = m.exec(none(asked));
  if (a) return a[0];
  var b = m.exec(none(stamp));
  return b ? b[0] : today();
}
// What an invoice line makes of an amount without tax (`inside`: of one with its taxes in it): the tax.
function taxed(base, tax, rate, inside) { return inside ? R(R(base + tax) * rate / (100 + rate)) : R(R(base * (1 + rate / 100)) - base); }
// One more amount on a list of [account, name, taxes, rate, base, tax amount]: merged into the last one of its account
// and taxes while the tax an invoice line works out on the merged amount is the sum of the taxes; else a line of its own.
function merge(groups, g, inside) {
  for (var i = groups.length - 1; i >= 0; i--) {
    var h = groups[i];
    if (h[0] !== g[0] || h[2] !== g[2] || h[3] !== g[3] || !h[6] !== !g[6]) continue;
    var base = R(h[4] + g[4]), tax = R(h[5] + g[5]);
    if (taxed(base, tax, h[3], inside || h[6]) === tax) { h[4] = base; h[5] = tax; return; }
    break;
  }
  groups.push(g.slice());
}
// Had one of these amounts tax in its price? The document then holds its prices with tax.
function insides(f) { return (f && f.g || []).some(function (g) { return !!g[6]; }); }
function noAccount(name) { return 'The cash rounding method "' + name + '" has no Profit/Loss Accounts set, so no rounding line can be added.'; }
var mode = str(input.mode);
if (mode === 'line') {
  var a = str(input.acc), an = str(input.aname);
  if (!a) { a = str(input.cacc); an = str(input.cname); }
  output = {stamp: JSON.stringify([a, a ? an : '', none(input.taxes) || str(input.tax), num(input.own) || num(input.rate), num(input.inc) ? 1 : 0])};
} else if (mode === 'method') {
  output = {stamp: JSON.stringify([str(input.id), str(input.name), label(input.kind)])};
} else if (mode === 'order') {
  var ls = list(input.lstamp), lr = list(input.lrate), lb = list(input.lsub), lt = list(input.ltax), lq = list(input.lqty);
  var groups = [], moving = false, sum = 0;
  for (var i = 0; i < ls.length; i++) {
    var st = parse(ls[i], ['', '', '']);
    if (num(lq[i]) !== 0) moving = true;
    var b = R(num(lb[i])), t = R(num(lt[i]));
    sum += b + t;
    if (b === 0 && t === 0) continue;
    var one = [str(st[0]), str(st[1]), str(st[2]), st.length > 3 ? num(st[3]) : num(lr[i]), b, t];
    if (num(st[4])) one.push(1);
    merge(groups, one, false);
  }
  var ps = list(input.pstamp), pa = list(input.pamount), pays = [], big = -1;
  for (i = 0; i < ps.length; i++) {
    var m = parse(ps[i], ['', '', '']);
    pays.push([str(m[0]), str(m[1]), str(m[2]), R(num(pa[i])), str(m[2]) === 'Customer Account' ? str(input.customer) : '']);
  }
  for (i = 0; i < pays.length; i++) if (pays[i][2] === 'Cash' && (big < 0 || pays[i][3] > pays[big][3])) big = i;
  if (big >= 0) pays[big][3] = R(pays[big][3] - num(input.change));
  pays = pays.filter(function (p) { return p[3] !== 0; });
  var total = str(input.total) ? num(input.total) : sum;
  var made = {g: groups, p: pays}, rounded = R(num(input.round));
  if (rounded) made.r = [none(input.rname) || 'Rounding', rounded, none(input.rloss), none(input.rgain)];
  if (!groups.length && !pays.length && !rounded) moving = false;                       // goods given away: there is nothing to book, and Odoo makes no entry either
  output = {kind: !moving ? 'zero' : (str(input.refund) || total < 0 ? 'refund' : 'sale'), figures: JSON.stringify(made)};
} else if (mode === 'batch') {
  var figs = list(input.figs), ids = list(input.ids), kind = str(input.kind), sign = kind === 'refund' ? -1 : 1;
  var lines = [], sums = {}, order = [], count = 0, first = '', grand = 0, off = null, offBy = 0;
  var inside = figs.some(function (x) { return insides(parse(x, null)); });
  for (var o = 0; o < figs.length; o++) {
    var f = parse(figs[o], null);
    if (!f || !f.g) continue;
    count++;
    if (!first) first = str(ids[o]);
    f.g.forEach(function (g) {
      var acc = str(g[0]) || str(input.jdacc), name = str(g[0]) ? str(g[1]) : str(input.jdname);
      merge(lines, [acc, name, str(g[2]), num(g[3]), R(sign * num(g[4])), R(sign * num(g[5]))], inside);
      grand += sign * (num(g[4]) + num(g[5]));
    });
    if (f.r) { off = off || f.r; offBy += sign * num(f.r[1]); }
    (f.p || []).forEach(function (p) {
      var later = str(p[2]) === 'Customer Account', k = str(p[0]) + '|' + (later ? str(p[4]) : '');
      if (!sums[k]) { sums[k] = {method: str(p[0]), name: str(p[1]), later: later, partner: later ? str(p[4]) : '', amount: 0}; order.push(k); }
      sums[k].amount += num(p[3]);
    });
  }
  var date = dated(input.date, input.closed), session = str(input.session), outLines = [], outPays = [], n = 0;
  lines.forEach(function (g) {
    if (g[4] === 0 && g[5] === 0) return;
    n++;
    outLines.push({name: g[1] || 'Sales', seq: String(n * 10), price: money(inside ? g[4] + g[5] : g[4]), account: g[0], tax: g[2]});
  });
  // one net line for the cash that was rounded, named after the method: what the shop took less than its orders is a loss
  offBy = R(offBy);
  if (offBy) {
    outLines.push({name: str(off[0]), seq: String((n + 1) * 10), price: money(offBy), account: str(offBy < 0 ? off[2] : off[3]), tax: ''});
    grand += offBy;
  }
  order.forEach(function (k) {
    var s = sums[k], amount = R(s.amount);
    if (amount === 0) return;
    outPays.push({method: s.method, name: s.name, amount: s.later ? money(amount) : money(Math.abs(amount)),
                  direction: s.later ? 'Later' : (amount > 0 ? 'Inbound' : 'Outbound'),
                  memo: s.name + ' POS session ' + session, partner: s.partner || '-',
                  key: 'later|' + first + '|' + s.method + '|' + s.partner, date: date});
  });
  var error = '';
  if (count && !outLines.length) error = 'These orders have no amount to post.';
  if (outLines.some(function (l) { return !l.account; })) error = 'A line has no income account: set one on the product, its category or the closing journal.';
  if (offBy && !str(offBy < 0 ? off[2] : off[3])) error = noAccount(str(off[0]));
  output = {count: String(count), type: kind === 'refund' ? str(input.tcrn) : str(input.tinv), taxmode: str(inside ? input.min : input.mex), date: date,
            key: 'closing|' + str(input.sid) + '|' + kind + '|' + first, lines: outLines, lcount: String(outLines.length),
            pays: outPays, pcount: String(outPays.length), total: money(grand), error: error};
} else if (mode === 'journal') {
  var kd = str(input.kind);
  var j = kd === 'bank' ? none(input.mj) : kd === 'later' ? none(input.cj) : none(input.cash);
  output = {journal: j || '-'};
} else if (mode === 'entry') {
  var k2 = str(input.kind), amt = R(num(input.amount)), ses = str(input.session), mname = str(input.mname);
  var d = dated(input.date, k2 === 'open' ? input.opened : input.closed);
  var text = none(input.label), items = [], why = '', ref = '', partner = '';
  var item = function (name, account, balance, who, term) {
    return {name: name, date: d, partner: who || '', account: account, debit: money(balance > 0 ? balance : 0),
            credit: money(balance < 0 ? -balance : 0), due: d, kind: term ? 'Payment Term' : 'Product', tax: '', taxes: '',
            grids: '', seq: String((items.length + 1) * 10)};
  };
  // `term`: which side is what a customer owes or is owed ('debit', 'credit'): the item other documents are matched on
  var two = function (name, debitAcc, creditAcc, value, debitWho, creditWho, term) {
    if (!debitAcc || !creditAcc) { why = 'An account is missing for this entry.'; return; }
    items.push(item(name, debitAcc, value, debitWho, term === 'debit'));
    items.push(item(name, creditAcc, -value, creditWho, term === 'credit'));
  };
  if (k2 === 'open') {                                  // amount: '<counted>|<expected>', nothing expected the first time
    var both = str(input.amount).split('|');
    amt = R(num(both[0]) - num(both[1]));
    k2 = 'diff';
  }
  var cash = str(input.jdef);
  if (str(input.kind) === 'open' && !none(input.opened)) why = 'The session is not opened yet.';
  // the first float of a shop is its own money put in the drawer: there is no earlier count it could differ from
  else if (str(input.kind) === 'open' && !none(input.before)) why = 'The first float of the shop is not a difference.';
  else if (!none(input.journal)) why = 'There is no journal for this entry.';
  else if (amt === 0) why = 'Nothing to book.';
  else if (k2 === 'in' || k2 === 'out') {
    ref = ses + '-' + k2 + '-' + text;
    if (k2 === 'in') two(ref, cash, str(input.jsus), Math.abs(amt)); else two(ref, str(input.jsus), cash, Math.abs(amt));
  } else if (k2 === 'diff') {
    ref = 'Cash correction from ' + ses;
    if (amt > 0) two(ref, cash, str(input.jpro), amt); else two(ref, str(input.jlos), cash, -amt);
  } else if (k2 === 'bank') {
    // amount: what the payments come to less what was counted. The payments are booked in full, so the difference comes
    // off the account they were booked on: the bank side ends at what was counted and nothing stays open on a customer
    ref = 'Bank difference for ' + mname + ' in ' + ses;
    var pm = str(input.jout) || str(input.jdef);
    if (amt > 0) two(mname, str(input.jlos), pm, amt); else two(mname, pm, str(input.jpro), -amt);
  } else if (k2 === 'later') {
    ref = text || (mname + ' POS session ' + ses);
    var hasParent = !!str(input.custpar);
    var who = hasParent ? str(input.custpar) : str(input.cust);
    var rec = (hasParent ? str(input.cprec) : str(input.crec)) || str(input.corec), pos = str(input.posrec);
    if (!who) why = 'A customer is required to use the payment method ' + mname + '.';
    // Odoo 20 compares the two accounts: its default customer always has the till's own. Here any contact can be a shop's default customer, often one
    // with the same account as the buyer, so what counts is whether the debt changes hands.
    else if (who === str(input.dcid)) why = 'Already on the customer\'s receivable.';
    else if (amt > 0) two(mname || ref, rec, pos, amt, who, str(input.dcid), 'debit');
    else two(mname || ref, pos, rec, -amt, str(input.dcid), who, 'credit');
    partner = who;
  } else why = 'Unknown kind of entry: ' + k2;
  output = {act: items.length === 2 ? 'make' : 'skip', why: why, items: items, count: String(items.length), date: d,
            ref: ref, partner: partner};
} else if (mode === 'reversal') {
  var fg = parse(input.figs, {g: [], p: []}), refund = str(input.kind) === 'refund', sg = refund ? -1 : 1;
  var oid = str(input.oid), rl = [], rt = [], d2 = today(), c = 0, within = insides(fg);
  var first2 = (str(input.ckey).split('|')[3]) || '';      // the closing entry's key ends with its first order
  (fg.g || []).forEach(function (g) {
    var acc = str(g[0]) || str(input.jdacc), name = str(g[0]) ? str(g[1]) : str(input.jdname);
    if (num(g[4]) === 0 && num(g[5]) === 0) return;
    c++;
    rl.push({name: 'Reversal of ' + (name || 'Sales'), seq: String(c * 10), price: money(sg * (num(g[4]) + (within ? num(g[5]) : 0))), account: acc, tax: str(g[2])});
  });
  if (fg.r) {
    var back = R(sg * num(fg.r[1]));
    rl.push({name: 'Rounding reversal: ' + str(fg.r[0]), seq: String((c + 1) * 10), price: money(back), account: str(back < 0 ? fg.r[2] : fg.r[3]), tax: ''});
  }
  (fg.p || []).forEach(function (p, i) {
    if (num(p[3]) === 0) return;
    rt.push({amount: money(-num(p[3])), label: 'Payment reversal ' + str(p[1]), key: 'back|' + oid + '|' + i,
             with2: str(p[2]) === 'Customer Account' ? '-' : str(input.inv), partner: str(input.customer) || '-', date: d2,
             ses: str(input.sid),
             // the entry that moved a sale on account to the customer, by its key ('-' for a payment at the till)
             find: str(p[2]) === 'Customer Account' && first2 ? 'later|' + first2 + '|' + str(p[0]) + '|' + str(p[4]) : '-'});
  });
  output = {type: refund ? str(input.tinv) : str(input.tcrn), taxmode: str(within ? input.min : input.mex), date: d2, key: 'reversal|' + oid,
            ref: 'Partial reversal of ' + str(input.cnumber) + ' for PoS Order invoicing', lines: rl, lcount: String(rl.length),
            transfers: rt, tcount: String(rt.length)};
} else if (mode === 'refuse') {
  var nums = list(input.numbers), sts = list(input.states), bad = [], names = parse(input.opts, {});
  for (var q = 0; q < Math.max(nums.length, sts.length); q++) {
    var st = label(sts[q]), nm = str(nums[q]);
    st = names[st] || st;                                         // a status comes as its option's key
    if (st === 'Posted' || (!st && !nm)) continue;                // a posted invoice; an order whose look-ups are blank
    bad.push((nm || 'Draft') + ' - ' + (st || 'Draft'));
  }
  output = {count: String(bad.length),
            message: bad.length ? 'You cannot close the POS when invoices are not posted.\nInvoices: ' + bad.join('\n') : ''};
} else {
  output = {error: 'unknown mode ' + mode};
}
