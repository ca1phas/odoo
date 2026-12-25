// Pay several documents at once, for payseveral.py. Odoo 20 account_payment_register.py: the documents selected are grouped by customer or
// vendor, account, currency and recipient bank account (_get_line_batch_key); one payment for each document, or one for each group
// (group_payment). Documents of one holder that go opposite ways, as an invoice and a credit note, share one payment
// of what is left between them, when the bank account of each way is one and the same (_compute_batches): first the credit notes are matched
// with the invoices (pairs), then the payment pays what is left. Offline cases: node nocoly/build/payseveral_check.js
//
// Kept apart from a group: a document that takes its early payment discount, and one paid by installment, get a payment of their own,
// as a payment over several is matched with each of them in full.
//
// mode "press"  a text no other press has, by which the documents selected are found again: Out press
// mode "prefix" In code (the journal's Sequence Prefix), date: Out prefix, what a payment's number starts with, as "Payments: number it, and the
//               invoice follows" (paymethods.py) makes it. The payments of one run are numbered here: made together, they would all take the same one.
// mode "plan"   In (text): chosen (how many were selected); date, group (One Payment For's label), journal, jname (the journal's id and name);
//               method (the chosen method's name, or empty); lid lname ltype (that journal's payment methods, active ones); work, work_2 (what each
//               document noted, a hundred from each end); prefix, lastno (the last number given that starts with it)
//               Out: first, second (the payments to make, a hundred each), count, count2, say; pairs (doc, with: two documents to match before
//               the payments are made), pcount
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
function show(x, dec) {
  var p = Math.abs(x).toFixed(dec).split('.');
  return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : '');
}
var LIMIT = 200, mode = str(input.mode);
var IN = ['Customer Invoice', 'Sales Receipt', 'Vendor Credit Note'], SALE = ['Customer Invoice', 'Sales Receipt', 'Customer Credit Note'];
if (mode === 'press') {
  output = {press: new Date().toISOString() + ' ' + Math.random().toString(36).slice(2, 10)};
} else if (mode === 'prefix') {
  output = {prefix: 'P' + (str(input.code) || '-') + '/' + ((str(input.date).match(/\d{4}/) || [''])[0] || '-') + '/'};
} else if (mode === 'plan') {
  output = plan();
}
function no(why) { return {first: [], second: [], count: '0', count2: '0', pairs: [], pcount: '0', say: 'No payment was made. ' + why}; }
function plan() {
  var chosen = Math.round(num(input.chosen)), docs = [], seen = {}, out = [];
  if (chosen > LIMIT) return no(chosen + ' documents were selected, and one payment run takes up to ' + LIMIT + '. Select fewer.');
  list(input.work).concat(list(input.work_2)).forEach(function (t) {
    var d;
    try { d = JSON.parse(str(t)); } catch (e) { return; }
    if (d && d.id && !seen[d.id]) { seen[d.id] = 1; docs.push(d); }
  });
  var m = str(input.date).match(/(\d{4})-(\d{1,2})-(\d{1,2})/), journal = str(input.journal);
  if (!m) return no('Give the payment date.');
  if (!journal) return no('Choose the journal the money goes through.');
  var date = m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2), day = date.split('-').reverse().join('/');
  var open = docs.filter(function (d) { return num(d.amount) > 0; });
  docs.forEach(function (d) { if (!(num(d.amount) > 0)) out.push(d.no); });
  if (!open.length) return no('There is nothing left to pay on the documents selected.');
  var sale = open.filter(function (d) { return SALE.indexOf(d.type) >= 0; }).length;
  if (sale && sale < open.length) return no('Customer documents and vendor documents cannot be paid together. Select one kind.');
  // the journal's method for money received or sent: the chosen one's namesake, else its first
  var ids = list(input.lid), names = list(input.lname), types = list(input.ltype), wish = str(input.method), method = {}, lacks = '';
  ['Receive', 'Send'].forEach(function (way) {
    var fit = [];
    for (var i = 0; i < ids.length; i++) if (str(types[i]) === (way === 'Receive' ? 'Inbound' : 'Outbound')) fit.push({id: str(ids[i]), name: str(names[i])});
    var same = fit.filter(function (x) { return wish && x.name === wish; });
    method[way] = (same[0] || fit[0] || {id: ''}).id;
  });
  var groups = [], at = {}, each = str(input.group) !== 'Each customer or vendor';
  function wayOf(d) { return IN.indexOf(d.type) >= 0 ? 'Receive' : 'Send'; }
  function alone(d) { return each || d.early === '1' || d.part === '1' || !d.holder; }
  var banks = {};                                  // of each holder and way: the bank accounts its documents name
  open.forEach(function (d) { if (!alone(d)) { var b = banks[d.holder] = banks[d.holder] || {Receive: {}, Send: {}}; b[wayOf(d)][str(d.bank)] = 1; } });
  function one_(o) { return Object.keys(o).length === 1; }
  open.forEach(function (d) {
    var way = wayOf(d), own = alone(d), both = !own && one_(banks[d.holder].Receive) && one_(banks[d.holder].Send);
    var key = own ? d.id : both ? [d.holder, d.acc, d.curkey].join('|') : [d.holder, d.acc, d.curkey, way, way === 'Send' ? d.bank : ''].join('|');
    if (!at[key]) { at[key] = {way: way, docs: [], all: []}; groups.push(at[key]); }
    at[key].docs.push(d); at[key].all.push(d);
  });
  // opposite ways in one group: match them with each other, the payment is for what is left
  var pairs = [], off = {}, offs = [];
  groups.forEach(function (g) {
    var cents = function (d) { return Math.round(num(d.amount) * 1000); };
    var ins = g.all.filter(function (d) { return wayOf(d) === 'Receive'; }), outs = g.all.filter(function (d) { return wayOf(d) === 'Send'; });
    g.all.forEach(function (d) { d.left = cents(d); });
    if (!ins.length || !outs.length) return;
    var i = 0, o = 0, c = g.docs[0].cur, dec = g.docs[0].dec > 1 ? g.docs[0].dec : 2;
    if (!off[c]) { off[c] = {x: 0, dec: dec}; offs.push(c); }
    while (i < ins.length && o < outs.length) {
      var x = Math.min(ins[i].left, outs[o].left);
      pairs.push({doc: ins[i].id, with: outs[o].id, item: '', mode: 'match'});
      ins[i].left -= x; outs[o].left -= x; off[c].x += x / 1000;
      if (!ins[i].left) i++;
      if (!outs[o].left) o++;
    }
    g.docs = g.all.filter(function (d) { return d.left > 0; });
    if (g.docs.length) g.way = wayOf(g.docs[0]);
  });
  if (pairs.length > 100) return no('More than 100 invoices and credit notes would have to be matched with each other first. Select fewer.');
  groups = groups.filter(function (g) { return g.docs.length; });
  groups.forEach(function (g) { if (!method[g.way]) lacks = g.way; });
  if (lacks) return no((str(input.jname) || 'The journal') + ' has no payment method for money ' + (lacks === 'Receive' ? 'received' : 'sent') + '.');
  var sums = {}, order = [];
  var after = parseInt(str(input.lastno).split('/').pop(), 10) || 0;
  var pays = groups.map(function (g, n) {
    var d = g.docs[0], total = 0, dec = d.dec > 1 ? d.dec : 2, one = true, refs = {};
    g.docs.forEach(function (x) { total += x.left / 1000; if (x.partner !== d.partner) one = false; });
    g.all.forEach(function (x) { if (x.ref || x.no) refs[x.ref || x.no] = 1; });
    if (!sums[d.cur]) { sums[d.cur] = {x: 0, dec: dec}; order.push(d.cur); }
    sums[d.cur].x += total;
    return {number: str(input.prefix) + ('0000' + (after + n + 1)).slice(-Math.max(5, String(after + n + 1).length)), docs: g.docs.map(function (x) { return x.id; }).join(','), partner: one ? d.partner : d.holder, ptype: g.way,
            side: SALE.indexOf(d.type) >= 0 ? 'Customer' : 'Vendor', amount: total.toFixed(dec), date: date, memo: Object.keys(refs).sort().join(', '),
            journal: journal, method: method[g.way], early: d.early === '1' ? '1' : '0', cur: d.curkey, bank: g.way === 'Send' ? d.bank : ''};
  });
  var used = !pairs.length ? '' : 'Invoices and credit notes were matched with each other first, for ' + offs.map(function (c) { return c + ' ' + show(off[c].x, off[c].dec); }).join(' and ') + '.';
  if (!pays.length) return {first: [], second: [], count: '0', count2: '0', pairs: pairs, pcount: String(pairs.length), say: used + ' Nothing was left to pay, so no payment was made.'};
  var say = (pays.length === 1 ? 'One payment was' : pays.length + ' payments were') + ' recorded for ' + open.length + (open.length === 1 ? ' document' : ' documents') +
            ', dated ' + day + (str(input.jname) ? ', through ' + str(input.jname) : '') + ': ' +
            order.map(function (c) { return c + ' ' + show(sums[c].x, sums[c].dec); }).join(' and ') + (pays.length === 1 ? '. It is under Payments.' : '. They are under Payments.');
  if (used) say += '\n' + used;
  if (out.length) say += '\nLeft out, as nothing is left to pay: ' + out.slice(0, 20).join(', ') + (out.length > 20 ? ' and ' + (out.length - 20) + ' more' : '') + '.';
  return {first: pays.slice(0, 100), second: pays.slice(100), count: String(Math.min(pays.length, 100)),
          count2: String(Math.max(pays.length - 100, 0)), pairs: pairs, pcount: String(pairs.length), say: say};
}
