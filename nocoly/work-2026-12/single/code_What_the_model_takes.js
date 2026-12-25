// What a bank transaction pays, worked out for a person to confirm (gap F21, 23 Dec 2026), for bankpropose.py. The proposing itself is not in Odoo's
// community source; taken from there are: the partner by the account number, compared without spaces and signs (account_bank_statement_line.py), and the
// models with their words, direction and share (account_reconcile_model.py). Offline cases: node nocoly/build/bankpropose_check.js
//
// mode "read"    In: label ref name account amount journal partner (the ids it has), print (what the last proposal was made from), again, rec, has,
//                    lid lsame (its lines to apply, and whether each still reads as the app wrote it)
//                Out: go ('1': look again), find ('1': for its partner too), own ('1': a person's lines are there), old (how many of the app's own), say print (for a transaction with lines of a person), words, named,
//                     w1…w12 (how a contact's name may start), a1…a3 (the last nine digits of account numbers), d1…d12 (numbers and references of documents), lo hi (its amount)
// mode "partner" In: label ref name account amount words journal; akey ahead aname (accounts found, their holder), cid cname ckey (contacts found), dno dref dpay dkey dtype
//                (documents found); Out: partner, key, found, note (how it was found, or what is in doubt: "how:…", "doubt:…"), print (kept on the transaction, so the
//                same one is not worked out twice)
// mode "seek"    In: key amount; Out: key ('-' for none), i0 o0 (the least open amount of a document money in, money out may pay), i1 i2 o1 o2 (exactly this amount): of the
//                side the money did not go, limits nothing meets
// mode "plan"    In: label ref name amount key who note; pid pno pmemo pkey pleft (payments of that amount); did dno dref dpay dtype ddue dkey dcur dstate dpaid (documents
//                    named, of that amount, of the partner; each list in up to three parts, did did2 did3); mid mname mway mwords (models); taken (what others propose)
//                Out: lines (one entry each), count, model, say, head (its first sentence), k1…k12 (the records proposed)
// mode "twice"   In: say head (of the plan), mid mabout mname (the lines just written), rid rabout rnum (all lines that propose the same records, with their numbers in the order they were
//                written); Out: off ('1': one of them was given to another transaction a moment before, so this one gives way), say
// mode "model"   In: kind or chosen, amount, mid mname mway mkind; Out: model, why
// mode "share"   In: part type rate taxed (what a model takes, the rate of its tax and the code of the account that has), amount left has (the transaction), lkind lamt lopen (the lines it has),
//                account tname label tlabel, book ('1': a person pressed a button; else the app proposes)
//                taxid taxuse gbase gtax rgbase rgtax (the tax: its id, Tax Type and tax grids)
//                Out: taxes gbase gtax tbase (tax marks of the journal items); go, why, base, tax (typed amounts, or empty: all that is left), two, tag, tag2 (how the lines read), label, label2, book
// mode "press"   Out: press (a text no other press has, by which the transactions selected are found again)
// mode "alone"   In: chosen (how many were selected); Out: alone ('1': only one)
// mode "covered" In: amount left has rec entry (a transaction), kind typed open msg name reads (its lines to apply), alone ('1': it is the only one selected), label
//                Out: go ('1': validate it), note (why it is left alone)
// mode "result"  In: label, rec, message (the transaction after it was validated), why; Out: note (one line for the message)
// mode "told"    In: chosen, ids ids2 (the transactions with the mark, from both ends), notes notes2; Out: say, count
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
function cents(v) { return Math.round(num(v) * 100); }
function money(c) { return (Math.abs(c) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function on(v) { return /^(1|1\.0|true|yes)$/i.test(str(v)); }
function bare(v) { return str(v).toUpperCase().replace(/[^A-Z0-9\u0080-\uFFFF]+/g, ''); }
function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
function rows(names) {                                       // the lists of up to three searches (did, did2, did3) as records
  var out = [];
  ['', '2', '3'].forEach(function (part) {
    if (input[names[0] + part] === undefined) return;
    var cols = names.map(function (n) { return list(input[n + part]); });
    cols[0].forEach(function (x, i) {
      if (!str(x)) return;
      var r = {};
      names.forEach(function (n, k) { r[n.slice(1)] = str(cols[k][i]); });
      out.push(r);
    });
  });
  return out;
}
function uniq(a) { var seen = {}; return a.filter(function (x) { return x && !seen[x] && (seen[x] = 1); }); }
// how companies end their name, longest first: "ACME SDN. BHD.", cut off by the bank as "ACME SDN B"
var ENDS = ['SDNBHD', 'SENDIRIANBERHAD', 'PTELTD', 'BERHAD', 'LIMITED', 'SDNBH', 'SDNB', 'BHD', 'SDN', 'LTD', 'PLT', 'INC', 'LLC'];
function short(k) {
  for (var i = 0; i < ENDS.length; i++) if (k.length > ENDS[i].length + 2 && k.slice(-ENDS[i].length) === ENDS[i]) return k.slice(0, -ENDS[i].length);
  return k;
}
// words of the banks themselves, never the start of a name
var BANKS = {};
('TRANSFER TRANSFERS TFR TRF FUND FUNDS IBG IBK IBFT GIRO INTERBANK DUITNOW FPX JOMPAY RENTAS PAYMENT PAYMENTS PAY PAID BILL BILLS INVOICE INVOICES INV TO FROM FOR OF THE A/C AC ACC ACCOUNT '
 + 'CREDIT CREDITED DEBIT DEBITED CR DR REF REFERENCE NO ONLINE ONLINETRF M2U MAYBANK CIMB RHB PBB PUBLIC BANK HLB HONG LEONG AMBANK CASH CHEQUE CHQ DEPOSIT WITHDRAWAL WDL ATM INWARD OUTWARD '
 + 'REMITTANCE TT INSTANT CDM SETTLEMENT RECEIVED BY AND').split(' ').forEach(function (w) { BANKS[w] = 1; });
function tokens(s) {
  return str(s).toUpperCase().split(/[\s,;:|*]+/).map(function (w) { return w.replace(/^[^A-Z0-9\u0080-\uFFFF]+|[^A-Z0-9\u0080-\uFFFF)]+$/g, ''); }).filter(Boolean);
}
// first words many names share: with the word after it
var COMMON = {};
'SYARIKAT PERNIAGAAN PERUSAHAAN KEDAI KLINIK SEKOLAH PERSATUAN KOPERASI MALAYSIA MALAYSIAN GLOBAL MUHAMMAD MOHAMAD MOHAMED MOHAMMAD AHMAD NURUL ABDUL TENAGA GOLDEN PERFECT UNITED ASIAN PACIFIC UNIVERSAL'
  .split(' ').forEach(function (w) { COMMON[w] = 1; });
function figures(w) { return /^\d/.test(w) || /\d.*\d/.test(w); }       // a number or a document's, no word of a name
function starts(s, whole) {                                  // "ACME" or "TEST BR" for every place of the text a name may begin at; `whole`: the text is a name
  var t = tokens(s), out = [];
  t.forEach(function (w, i) {
    if (whole ? i : BANKS[w] || w.length < 2 || figures(w)) return;
    var next = t[i + 1];
    out.push(w.length >= 5 && !COMMON[w] || !next || !whole && (BANKS[next] || figures(next)) ? w : w + ' ' + next);
  });
  return out.filter(function (x) { return x.length > 2; });
}
var MODE = str(input.mode);

// ── read ────────────────────────────────────────────────────────────────────────────────────────────────────────────
function numbers(s) {                                        // INV/2026/00012, also as INV202600012, INV 2026 00012, INV-2026-00012; and the words with a digit as they stand
  var t = str(s).toUpperCase(), out = [], m, r = /(?:^|[^A-Z0-9])([A-Z][A-Z0-9]{1,7}?)[\s\/\-_.]?(20\d\d)[\s\/\-_.]?(\d{3,6})(?!\d)/g;
  while ((m = r.exec(t))) out.push(m[1] + '/' + m[2] + '/' + ('00000' + m[3]).slice(-Math.max(5, m[3].length)));
  str(s).split(/[\s,;|*]+/).map(function (w) { return w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''); }).forEach(function (w) {
    if (!/\d/.test(w) || w.length < 3 || /^(19|20)\d\d$/.test(w) || /^\d{1,2}[\/\-.]\d{1,2}([\/\-.]\d{2,4})?$/.test(w) || /^\d{1,3}(,?\d{3})*[.]\d\d$/.test(w)) return;     // no dates, no amounts
    out.push(w);
  });
  return out;
}
function accounts(s) {                                       // 5140-1234 5678: at least seven digits, however they are grouped
  return (str(s).match(/\d[\d\-\s]{5,24}\d/g) || []).map(function (x) { return x.replace(/\D/g, ''); }).filter(function (x) { return x.length >= 7 && x.length <= 20; });
}
function fill(out, name, values, n, none) {                   // a search on an empty value stops the run: something no record has where there is none
  for (var i = 0; i < n; i++) out[name + (i + 1)] = values[i] || none;
}
function tail(k) { return String(parseInt(k.slice(-9), 10)); }
function print(words, amount, partner, journal) { return words + '.' + hash([cents(amount), str(partner), str(journal)].join('|')); }
function read() {
  var label = str(input.label), ref = str(input.ref), name = str(input.name), account = str(input.account), amount = cents(input.amount), partner = str(input.partner);
  var words = hash([label, ref, name, account].map(bare).join('|')), was = str(input.print), again = on(input.again);
  var same = list(input.lsame).map(str), old = 0, own = 0, out = {};
  list(input.lid).map(str).forEach(function (x, i) { if (x) { if (on(same[i])) old++; else own++; } });
  var closed = on(input.rec) || on(input.has), changed = again || was !== print(words, amount / 100, partner, input.journal);
  out.go = amount && str(input.journal) && !closed && !own && changed ? '1' : '0';
  out.find = out.go === '1' && !partner && (again || was.split('.')[0] !== words) ? '1' : '0';
  out.own = own && !closed && changed ? '1' : '0';
  out.old = String(old);
  out.words = words;
  out.print = print(words, amount / 100, partner, input.journal);
  out.say = own ? 'Its lines were written or changed by hand, so nothing is proposed.' : '';
  var named = uniq(numbers(label).concat(numbers(ref)));
  var digits = uniq([account.replace(/\D/g, '')].concat(accounts(label), accounts(ref), accounts(name))).filter(function (x) { return x.length >= 6; }).map(tail);
  fill(out, 'w', uniq((name ? starts(name, true) : []).concat(starts(label), starts(ref))), 12, '-');
  fill(out, 'a', uniq(digits), 3, '-1');
  fill(out, 'd', named, 12, '-');
  out.named = named.length ? '1' : '0';
  out.lo = ((amount - 0.5) / 100).toFixed(3); out.hi = ((amount + 0.5) / 100).toFixed(3);
  return out;
}
var NEVER = '999999999999';
function seek() {
  var c = cents(input.amount), a = ((Math.abs(c) - 0.5) / 100).toFixed(3), b = ((Math.abs(c) + 0.5) / 100).toFixed(3), into = c > 0;
  return {key: str(input.key) || '-', i0: into ? '0.005' : NEVER, o0: into ? NEVER : '0.005', i1: into ? a : NEVER, i2: into ? b : '0', o1: into ? NEVER : a, o2: into ? '0' : b};
}

// ── partner ─────────────────────────────────────────────────────────────────────────────────────────────────────────
function names(text, words) {                                // whether what a document calls itself stands in the text: INV/2026/00001 neither in RINV/2026/00001 nor in INV/2026/000012
  var t = str(text).toUpperCase();
  return function (v) {
    var k = bare(v);
    if (k.length < 3 || !words && !/\d/.test(k) || /^\d{1,3}$/.test(k)) return false;
    return new RegExp('(^|[^A-Z0-9])' + k.split('').join('[^A-Z0-9]*') + '(?![A-Z0-9]|[.,][0-9])').test(t);
  };
}
function partner() {
  var label = str(input.label), ref = str(input.ref), name = str(input.name), doubt = '';
  var one = function (found, how) {                          // one contact, or the company that several of them belong to
    var keys = uniq(found.map(function (x) { return x.key; }));
    if (keys.length > 1 && !doubt) doubt = 'It may be of ' + some(uniq(found.map(function (x) { return x.name; }))) + '.';
    var who = found.length === 1 ? found[0].id : keys[0];
    return keys.length === 1 ? {partner: who, key: keys[0], found: '1', note: 'how:' + how, print: print(str(input.words), input.amount, who, input.journal)} : null;
  };
  // 1. the account number
  var plain = function (v) { return str(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); }, typed = plain(input.account), all = [typed].concat(accounts(label), accounts(ref), accounts(name));
  var acc = rows(['akey', 'ahead', 'aname']).filter(function (a) { return a.head && all.indexOf(plain(a.key)) >= 0; }), own = acc.filter(function (a) { return typed && plain(a.key) === typed; });
  var got = one((own.length ? own : acc).map(function (a) { return {id: a.head, key: a.head, name: a.name || a.key}; }), 'found by the bank account number');
  if (got) return got;
  // 2. the name: the one the bank gives, then one that stands in the text word for word, or cut off at its end
  var people = rows(['cid', 'cname', 'ckey']).map(function (c) { var k = bare(c.name); return {id: c.id, key: c.key || c.id, name: c.name, k: k, s: short(k)}; });
  var longest = function (found) { var n = Math.max.apply(null, found.map(function (p) { return p.s.length; }).concat(0)); return found.filter(function (p) { return p.s.length === n; }); };
  var given = bare(name), gs = short(given);
  if (given) {
    var same = people.filter(function (p) { return p.k === given || p.s === gs; });
    if (!same.length && gs.length >= 8) same = people.filter(function (p) { return p.k.indexOf(gs) === 0; });                 // cut off by the bank
    if (!same.length) same = longest(people.filter(function (p) { return p.s.length >= 8 && given.indexOf(p.s) === 0; }));     // the bank writes more after it
    if ((got = one(same, 'found by the name on the bank line'))) return got;
  }
  var stands = function (p) {
    return [label, ref].some(function (text) {
      var t = tokens(text).map(bare);
      return t.some(function (w, i) {
        for (var j = i, acc = ''; j < t.length; j++) {
          acc += t[j];
          if (acc.length >= 6 && (acc === p.k || acc === p.s)) return true;
          if (acc.length > p.k.length) return false;
        }
        return acc.length >= 10 && p.k.indexOf(acc) === 0;
      });
    });
  };
  if ((got = one(longest(people.filter(stands)), 'found by the name in the text'))) return got;
  // 3. the partner of a document whose number stands in the text
  var is = names(label + ' | ' + ref), way = cents(input.amount) > 0 ? IN : OUT;
  var docs = rows(['dno', 'dref', 'dpay', 'dkey', 'dtype']).filter(function (d) { return d.key && way[d.type]; }), by = docs.filter(function (d) { return is(d.no); });
  if (!by.length) by = docs.filter(function (d) { return is(d.ref) || is(d.pay); });
  got = one(by.map(function (d) { return {id: d.key, key: d.key, name: d.no}; }), 'found by the document in the text');
  return got || {partner: '', key: '', found: '0', note: doubt ? 'doubt:' + doubt : '', print: ''};
}

// ── plan ────────────────────────────────────────────────────────────────────────────────────────────────────────────
var IN = {'Customer Invoice': 1, 'Sales Receipt': 1, 'Vendor Credit Note': 1}, OUT = {'Vendor Bill': 1, 'Purchase Receipt': 1, 'Customer Credit Note': 1};
function has(words, text) {                                  // one of a model's words (a comma or a new line between them) stands in the text as whole words
  var t = ' ' + str(text).toUpperCase().replace(/[^A-Z0-9\u0080-\uFFFF%&]+/g, ' ').trim() + ' ';
  return str(words).toUpperCase().split(/[,;\n]+/).map(function (w) { return w.replace(/[^A-Z0-9\u0080-\uFFFF%&]+/g, ' ').trim(); })
    .filter(function (w) { return w && t.indexOf(' ' + w + ' ') >= 0; })[0] || '';
}
function sums(docs, want) {                                  // the sets of two to five documents that add up to it, two at most: more than one is not clear
  var found = [], steps = 0;
  function go(from, left, picked, most) {
    if (found.length > 1 || steps > 400000) return;
    for (var i = from; i < docs.length; i++) {
      steps++;
      var d = docs[i];
      if (d.c > left) continue;
      if (d.c === left) { if (picked.length) { found.push(picked.concat(d)); if (found.length > 1) return; } continue; }
      if (picked.length + 1 < most) go(i + 1, left - d.c, picked.concat(d), most);
    }
  }
  var all = docs.reduce(function (s, d) { return s + d.c; }, 0);
  if (docs.length > 1 && all === want) return {sets: [docs], sure: true};
  go(0, want, [], docs.length <= 24 ? 5 : docs.length <= 60 ? 3 : 2);
  return {sets: found, sure: steps <= 400000};
}
function called(d) { return d.no || d.memo || 'a document without a number'; }
function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function some(a) { return a.length > 4 ? a.slice(0, 3).join(', ') + ' and ' + (a.length - 3) + ' more' : and(a); }
function plan() {
  var amount = cents(input.amount), want = Math.abs(amount), key = str(input.key), text = [str(input.label), str(input.ref)].join(' | '), is = names(text), said = names(text, true);
  var way = amount > 0 ? IN : OUT, taken = {}, note = str(input.note), head = /^how:/.test(note) ? str(input.who) + ' ' + note.slice(4) + '. ' : /^doubt:/.test(note) ? note.slice(6) + ' ' : '';
  list(input.taken).concat(list(input.taken2)).map(str).forEach(function (x) { if (x) taken[x] = 1; });
  var free = function (d) { return !taken[d.id]; }, names_of = function (a) { return some(a.map(called)); };
  var mark = print(str(input.words), input.amount, input.partner, input.journal);
  var answer = function (lines, say, model) {
    var out = {lines: lines, count: String(lines.length), model: model || '', say: (head + say).trim(), print: mark, head: head.trim()};
    fill(out, 'k', lines.map(function (x) { return x.what; }), 12, '-');
    return out;
  };
  var doc = function (d) { return {kind: 'Document', doc: d.id, pay: '', what: d.id, label: d.no, tag: 'Document|' + d.no + '|'}; };
  // 1. a payment of that amount the bank has not shown yet
  var pays = rows(['pid', 'pno', 'pmemo', 'pkey', 'pleft']).filter(function (p) { return cents(p.left) === amount && (!key || p.key === key); }), left = pays.filter(free);
  if (left.length > 1) { var told = left.filter(function (p) { return said(p.no) || said(p.memo); }); if (told.length === 1) left = told; }
  if (left.length === 1) return answer([{kind: 'Payment', doc: '', pay: left[0].id, what: left[0].id, label: left[0].no, tag: 'Payment|' + left[0].no + '|'}],
                                       'Payment ' + left[0].no + ' has this amount and was not at the bank yet.');
  if (left.length) return answer([], 'Payments ' + names_of(left) + ' have this same amount. Choose the right one.');
  if (pays.length) return answer([], 'Payment ' + names_of(pays) + ' has this amount, but is proposed for another bank transaction already.');
  // the documents found, each once
  var seen = {}, every = rows(['did', 'dno', 'dref', 'dpay', 'dtype', 'ddue', 'dkey', 'dcur', 'dstate', 'dpaid']).filter(function (d) {
    if (seen[d.id] || !way[d.type]) return false;
    d.c = cents(d.due); d.home = !d.cur || d.cur === 'MYR'; d.open = /Posted/.test(d.state) && /Not Paid|Partially Paid/.test(d.paid) && d.c > 0;
    return (seen[d.id] = 1);
  });
  var mine = every.filter(function (d) { return !key || d.key === key; }), open = mine.filter(function (d) { return d.open && d.home; });
  var tell = function (docs) { var a = docs.filter(function (d) { return is(d.no); }); return a.length ? a : docs.filter(function (d) { return is(d.ref) || is(d.pay); }); };
  // 2. documents whose number or reference stands in the text
  var named = tell(mine), due = named.filter(function (d) { return d.open && d.home && free(d); });
  if (due.length && uniq(due.map(function (d) { return d.key; })).length === 1) {
    var total = due.reduce(function (s, d) { return s + d.c; }, 0), rest = want, take = due.filter(function (d) { var x = rest > 0; rest -= d.c; return x; }), single = take.length === 1;
    var sum = take.reduce(function (s, d) { return s + d.c; }, 0);
    return answer(take.map(doc), names_of(take) + (single ? ' stands' : ' stand') + ' in the text' + (sum === want ? '.' : sum > want
      ? ': ' + money(want) + ' of the ' + money(sum) + ' still to pay.' : ': ' + money(sum) + ' still to pay, so ' + money(want - sum) + ' of this transaction stays open.'));
  }
  // 3. words of a reconciliation model
  var words = text + ' | ' + str(input.name), hit = '';
  var fit = rows(['mid', 'mname', 'mway', 'mwords']).filter(function (m) { return !hit && (m.way === 'Both' || !m.way || m.way === (amount > 0 ? 'Money In' : 'Money Out')) && (hit = has(m.words, words)); })[0];
  if (fit) return answer([], fit.name + ': the text says "' + hit.toLowerCase() + '".', fit.id);
  // 4. one document with exactly that amount
  var exact = open.filter(function (d) { return d.c === want; }), able = exact.filter(free);
  if (able.length === 1) return answer([doc(able[0])], called(able[0]) + ' is open for exactly this amount.');
  if (able.length) return answer([], names_of(able) + ' are ' + (able.length === 2 ? 'both' : 'all') + ' open for this amount. Choose the right one.');
  if (exact.length) return answer([], called(exact[0]) + ' is open for this amount, but is proposed for another bank transaction already.');
  // 5. a few of the partner's documents that add up to it
  var why = named.filter(function (d) { return !d.open; })[0], foreign = named.filter(function (d) { return d.open && !d.home; })[0], other = key && tell(every)[0];
  if (key) {
    var few = open.filter(free), s = sums(few, want);
    if (s.sets.length === 1 && s.sure) return answer(s.sets[0].map(doc), names_of(s.sets[0]) + ' add up to exactly this amount.');
    if (s.sets.length > 1) return answer([], 'Several sets of open documents add up to this amount. Choose the right ones.');
  }
  if (foreign) return answer([], called(foreign) + ' stands in the text, but is in ' + foreign.cur + ': pay it with its own Pay button.');
  if (why) return answer([], called(why) + ' stands in the text, but nothing is left to pay on it.');
  if (other) return answer([], called(other) + ' stands in the text, but belongs to another partner.');
  if (key) return answer([], open.length ? 'Nothing open of this partner has or adds up to this amount.' : 'Nothing is open for this partner.');
  return answer([], 'Its partner is not known, and nothing open has this amount.');
}

function twice() {                                           // transactions that arrive together do not see each other's proposals before they are written: afterwards the first one keeps it
  var order = function (v) { return parseInt(str(v).replace(/\D/g, ''), 10) || 0; }, others = rows(['rid', 'rabout', 'rnum']), mine = rows(['mid', 'mabout', 'mname']), own = {};
  mine.forEach(function (m) { own[m.id] = 1; });
  var lost = mine.filter(function (m) {
    var me = others.filter(function (r) { return r.id === m.id; })[0];
    return m.about && others.some(function (r) { return !own[r.id] && r.about === m.about && order(r.num) < (me ? order(me.num) : Infinity); });
  });
  if (!lost.length) return {off: '0', say: str(input.say)};
  return {off: '1', say: (str(input.head) + ' ' + some(lost.map(function (m) { return m.name || 'What it pays'; })) + (lost.length === 1 ? ' fits, but is' : ' fit, but are') + ' proposed for another bank transaction already.').trim()};
}

// ── models ──────────────────────────────────────────────────────────────────────────────────────────────────────────
function model() {                                           // the first model of a kind for the way the money went, or the one chosen
  var kind = str(input.kind), chosen = str(input.chosen), into = cents(input.amount) > 0, way = into ? 'Money In' : 'Money Out', words = into ? 'money that comes in' : 'money that goes out';
  var fits = rows(['mid', 'mname', 'mway', 'mkind']).filter(function (m) { return chosen ? m.id === chosen : m.kind === kind; }), able = fits.filter(function (m) { return !m.way || m.way === 'Both' || m.way === way; });
  if (able.length) return {model: able[0].id, why: ''};
  if (chosen) return {model: '', why: fits.length ? fits[0].name + ' is not for ' + words + '.' : 'Choose what to write it off as.'};
  return {model: '', why: 'There is no reconciliation model of the kind ' + kind + ' for ' + words + '. Add one under Reconciliation Models.'};
}
function plain(c) { return String(c / 100); }                // an amount as the line's own text has it: 50, 99.5, 0.05
function share() {
  var total = cents(input.amount), left = Math.abs(on(input.has) ? cents(input.left) : total), kinds = list(input.lkind), typed = list(input.lamt), open = list(input.lopen), n = 0, rest = left, none = 0, why = '';
  kinds.forEach(function (k, i) {
    var t = JSON.stringify(k || '');
    if (!str(k)) return;
    n++;
    var a = cents(typed[i]), o = Math.abs(cents(open[i]));
    if (/Write-off|bbfe73c6/.test(t)) { if (a) rest -= a; else none++; } else rest -= Math.abs(a) || Math.min(o, Math.max(rest, 0));
  });
  var rate = num(input.rate), part = num(input.part), fixed = /^Fixed/.test(str(input.type)), whole = !fixed && (part >= 100 || !part);
  var all = whole ? rest : fixed ? Math.round(part * 100) : Math.round(rest * part / 100), press = on(input.book);
  var tax = str(input.taxed) && rate > 0 ? all - Math.round(all / (1 + rate / 100)) : 0;
  if (!left) why = 'Nothing is left on this transaction.';
  else if (none) why = 'One of its lines writes off the rest already. Press Validate, or delete that line first.';
  else if (rest <= 0) why = 'Its lines cover the whole amount already. Press Validate, or delete the lines that are wrong.';
  else if (all > rest) why = 'Only ' + money(rest) + ' is left on this transaction, and the model takes ' + money(all) + '.';
  var base = whole ? '' : ((all - tax) / 100).toFixed(2), account = str(input.account), taxname = str(input.tname);
  // what the journal items need for the tax return, as on a document (account_reconcile_model.py, account_tax.py): the base item carries the tax and its base grids, the tax item its origin,
  // its base (credit negative) and its grids; the refund grids when the money goes the other way than the tax is for. A tax without an account of its own is not split off, so it is not marked.
  var use = str(input.taxuse), into = total > 0, back = (/^Sales/.test(use) && !into) || (/^Purchase/.test(use) && into), marked = str(input.taxid) && (tax || rate === 0);
  var marks = {taxes: marked ? str(input.taxid) : '', gbase: marked ? str(back ? input.rgbase : input.gbase) : '', gtax: marked ? str(back ? input.rgtax : input.gtax) : '',
               tbase: marked ? ((into ? tax - all : all - tax) / 100).toFixed(2) : ''};
  return {taxes: marks.taxes, gbase: marks.gbase, gtax: marks.gtax, tbase: marks.tbase, go: why ? '0' : '1', why: why, base: base, tax: tax ? (tax / 100).toFixed(2) : '', two: !why && tax ? '1' : '0', tag: press ? '' : 'Write-off|' + account + '|' + (whole ? '' : plain(all - tax)),
          tag2: press || !tax ? '' : 'Write-off|' + taxname + '|' + plain(tax), label: str(input.label) || str(input.tlabel), label2: taxname,
          book: press && !n && !why ? '1' : '0', added: press && n && !why ? '1' : '0'};
}
// ── validating a selection ──────────────────────────────────────────────────────────────────────────────────────────
function covered() {                                         // a transaction of a selection is validated only when its lines cover it wholly
  var total = Math.abs(on(input.has) ? cents(input.left) : cents(input.amount)), rest = total, free = 0, n = 0, msg = '', names = list(input.name), typed = list(input.typed), open = list(input.open), says = list(input.msg);
  var seen = {}, double = '';
  if (on(input.rec)) return {go: '0', note: 'reconciled already'};
  if (!str(input.entry)) return {go: '0', note: 'no journal entry yet'};
  list(input.kind).forEach(function (k, i) {
    if (!str(k)) return;
    n++;
    var what = str(list(input.reads)[i]).split('|');            // "Document|BILL/2026/00012|": one bill or payment stands on one line only, or the second is booked beside it
    if (what[0] !== 'Write-off' && what[1]) { if (seen[what[0] + what[1]] && !double) double = what[1] + ' stands on two of its lines, keep one'; seen[what[0] + what[1]] = 1; }
    if (str(says[i]) && !msg) msg = (str(names[i]) || 'a line') + ': ' + str(says[i]).replace(/\.$/, '');
    var a = cents(typed[i]);
    if (/Write-off|bbfe73c6/.test(JSON.stringify(k))) { if (a) rest -= a; else free++; } else rest -= Math.abs(a) || Math.min(Math.abs(cents(open[i])), Math.max(rest, 0));
  });
  if (double) return {go: '0', note: double};
  if (on(input.alone)) return {go: '1', note: ''};             // the only one selected: a part may be booked, and what is wrong is said on it
  if (!n) return {go: '0', note: 'no lines yet'};
  if (msg) return {go: '0', note: msg};
  if (rest > 0 && !free) return {go: '0', note: 'its lines cover ' + money(total - rest) + ' of ' + money(total)};
  return {go: '1', note: ''};
}
function result() {
  var ok = on(input.rec), why = str(input.why) || str(input.message).replace(/\.$/, '') || 'part of it is booked';
  return {note: JSON.stringify({l: str(input.label) || 'without a text', ok: ok && !str(input.why) ? 1 : 0, why: ok && !str(input.why) ? '' : why})};
}
function told() {
  var seen = {}, notes = list(input.notes).concat(list(input.notes2)), all = [];             // the same records from both ends: each counts once
  list(input.ids).concat(list(input.ids2)).map(str).forEach(function (id, i) {
    if (!id || seen[id]) return;
    seen[id] = 1;
    try { var x = JSON.parse(str(notes[i])); if (x && x.l) all.push(x); } catch (e) {}
  });
  var ok = all.filter(function (x) { return x.ok; }).length, bad = all.filter(function (x) { return !x.ok; }), chosen = Math.round(num(input.chosen)), many = function (n) { return n + ' bank transaction' + (n === 1 ? '' : 's'); };
  var more = chosen > all.length ? ' Of the ' + chosen + ' selected, only ' + all.length + ' could be told apart here: the list To Reconcile shows what is left.' : '';
  if (chosen === 1 && ok) return {say: '', count: '0'};
  return {say: (ok ? many(ok) + ' reconciled.' : 'Nothing was reconciled.') + (bad.length ? ' Left alone: ' + bad.slice(0, 15).map(function (x) { return x.l + ' (' + x.why + ')'; }).join('; ') + (bad.length > 15 ? '; and ' +
          (bad.length - 15) + ' more' : '') + '.' : '') + more, count: '1'};
}
output = MODE === 'read' ? read() : MODE === 'partner' ? partner() : MODE === 'seek' ? seek() : MODE === 'plan' ? plan() : MODE === 'twice' ? twice() : MODE === 'model' ? model() : MODE === 'share' ? share()
  : MODE === 'alone' ? {alone: Math.round(num(input.chosen)) === 1 ? '1' : '0'} : MODE === 'press' ? {press: new Date().toISOString() + ' ' + Math.random().toString(36).slice(2, 10)} : MODE === 'covered' ? covered() : MODE === 'result' ? result() : MODE === 'told' ? told() : {};
