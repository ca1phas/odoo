// What a bank's statement file holds, read for the button Load File on Bank Statements (gap F22, 23 Dec 2026), for bankload.py. Four kinds of file: CSV with the headings banks use (or
// with a layout typed for the journal), OFX, CAMT.053 and MT940. Offline cases: node nocoly/build/bankload_check.js
//
// mode "where" In: files (what the file field gives a workflow: a list of addresses on this server); Out: url, name, ok, why
// mode "read"  In: text (the file; xml: the same, read by the step for XML files), status (what the server answered), name, own (the journal's account number), currency (the journal's), day (the statement's date), and the layout
//              of the journal: l_date l_text l_ref l_amount l_mark l_debit l_credit l_balance l_name l_account l_format l_skip l_sep; number (the statement's own)
//              Out: ok, why, count, first, last (its first and last day), half after (the middle: two searches), key (the statement's place in its journal on the last day, as its Order key)
// mode "load"  In: the same, and of the statement start end (its balances), mine (how many transactions it has), total (what they come to), title (its reference), extref (its external one), was (what the statement before it ended at
//              when it was saved), before (what the one before its new place ends at, empty when there is none), prefix (the journal's); there (how many transactions the journal has in those days) and what they are:
//              xid xday xamt xtext xref xuid xst (their statement's number), each also with 2, 3 and 4 after it
//              Out: ok, one, two (lists of {date, amount, label, ref, name, account, uid, seq}, a hundred each), count, count2, start, end, extref, date, title (what the statement holds afterwards),
//              left (how many were there before), say (what is written on the statement and told)
// A statement without transactions is the file's, as when Odoo makes it from the file: its date, its balances, also over what saving filled in or a person typed. One that has some is compared with the file.
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  try { var j = JSON.parse(v); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) { return [String(v)]; }
}
function str(v) { return v === undefined || v === null || typeof v === 'object' ? '' : String(v).trim(); }
function digits(v) { return str(v).replace(/\D/g, ''); }
function bare(v) { return str(v).toUpperCase().replace(/[^A-Z0-9\u00c0-\u024f\u3400-\u9fff]+/g, ''); }
function words(v) { return str(v).toLowerCase().replace(/\((rm|myr|usd|sgd)\)|\b(rm|myr)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); }
function tidy(v) { return str(v).replace(/\s+/g, ' ').trim(); }
function some(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function uniq(a) { var seen = {}; return a.filter(function (x) { var k = bare(x); return k && !seen[k] && (seen[k] = 1); }); }
function show(c) { var s = (Math.abs(c) / 100).toFixed(2).split('.'); return (c < 0 ? '-' : '') + s[0].replace(/\B(?=(\d{3})+$)/g, ',') + '.' + s[1]; }
function two(n) { return (n < 10 ? '0' : '') + n; }
var MONTHS = {jan: 1, feb: 2, mar: 3, mac: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, ogo: 8, ogos: 8, sep: 9, sept: 9, oct: 10, okt: 10, nov: 11, dec: 12, dis: 12};
var NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function iso(y, m, d, any) {
  y = Number(y); m = Number(m); d = Number(d);
  if (y < 100) y += 2000;
  if (!((any || y > 1990) && y < 2100 && m >= 1 && m <= 12 && d >= 1 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate())) return '';
  return y + '-' + two(m) + '-' + two(d);
}
function told(day) { var p = day.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

// ── an amount: {c: cents, s: whether its sign is written, ok} ──
var NONE = {c: 0, s: false, ok: false};
function money(v) {
  var t = str(v).replace(/\u00a0/g, ' '), neg = false, sign = false;
  if (!t || !/\d/.test(t)) return NONE;
  if (/^\(.*\)$/.test(t)) { neg = true; sign = true; t = t.slice(1, -1).trim(); }
  t = t.replace(/^(RM|MYR|USD|SGD|EUR)\s*|\s*(RM|MYR|USD|SGD|EUR)$/gi, '');
  var m = /\s*(DR|CR|D|C)\.?$/i.exec(t);
  if (m) { sign = true; neg = /^D/i.test(m[1]); t = t.slice(0, m.index); }
  if (/^[-\u2212\u2013]/.test(t)) { neg = true; sign = true; t = t.slice(1); } else if (/^\+/.test(t)) { sign = true; t = t.slice(1); }
  if (/[-\u2212\u2013]$/.test(t)) { neg = true; sign = true; t = t.slice(0, -1); } else if (/\+$/.test(t)) { sign = true; t = t.slice(0, -1); }
  t = t.replace(/^\s*(RM|MYR)\s*/i, '').replace(/[\s']/g, '');
  if (!/^[\d.,]+$/.test(t)) return NONE;
  var dot = t.lastIndexOf('.'), comma = t.lastIndexOf(','), cut = Math.max(dot, comma), tail = t.length - cut - 1, mark = t.charAt(cut);
  // the later of two marks is the decimal one; a mark alone is one of thousands when it stands twice or three figures follow it
  if (cut < 0 || (dot < 0 || comma < 0) && (t.indexOf(mark) !== cut || tail === 3)) cut = t.length;
  var c = Math.round(Number(t.slice(0, cut).replace(/[.,]/g, '') || '0') * 100 + Number('0.' + (t.slice(cut + 1) || '0')) * 100);
  return {c: neg ? -c : c, s: sign, ok: true};
}
function exact(v) {                                          // an amount of a format that writes it plainly: 1234.5, 1234,50, -12.345
  var t = str(v).replace(/\s/g, '');
  if (!/^[-+]?\d+([.,]\d*)?$/.test(t)) return money(v);
  return {c: Math.round(Number(t.replace(',', '.').replace(/\.$/, '')) * 100), s: true, ok: true};
}

// ── a day: `order` is DMY, MDY or YMD; a day without a year is the last one before `near` (the statement's date), a month past it at most ──
function day(v, order, near) {
  var t = tidy(v).replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+/i, ''), m, x, word = function (w) { return MONTHS[w.toLowerCase().slice(0, 3)] || 0; };
  var guess = function (mo, d) {
    var y = Number(str(near).slice(0, 4)) || new Date().getUTCFullYear(), got = iso(y, mo, d), limit = plus(/^\d{4}-\d\d-\d\d/.test(str(near)) ? str(near).slice(0, 10) : y + '-12-31', 31);
    return got && got > limit ? iso(y - 1, mo, d) : got;
  };
  if ((m = /^(\d{4})[-\/. ](\d{1,2})[-\/. ](\d{1,2})(?!\d)/.exec(t))) return iso(m[1], m[2], m[3]);
  if ((m = /^(20\d\d)(\d\d)(\d\d)(?!\d)/.exec(t)) && (x = iso(m[1], m[2], m[3]))) return x;
  if ((m = /^(\d{1,2})[-\/. ]?([A-Za-z]{3,9})[-\/. ,]*(\d{4}|\d{2})?(?!\d)/.exec(t)) && word(m[2])) return m[3] ? iso(m[3], word(m[2]), m[1]) : guess(word(m[2]), m[1]);
  if ((m = /^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})/.exec(t)) && word(m[1])) return iso(m[3], word(m[1]), m[2]);
  if ((m = /^(\d{1,2})[-\/. ](\d{1,2})(?:[-\/. ](\d{4}|\d{2}))?(?!\d)/.exec(t))) {
    if (order === 'YMD' && m[3]) return iso(m[1], m[2], m[3]);
    var mo = order === 'MDY' ? m[1] : m[2], d = order === 'MDY' ? m[2] : m[1];
    return m[3] ? iso(m[3], mo, d) : guess(mo, d);
  }
  if ((m = /^(\d\d)(\d\d)(\d{4}|\d\d)$/.exec(t))) return order === 'MDY' ? iso(m[3], m[1], m[2]) : order === 'YMD' && m[3].length === 2 ? iso(m[1], m[2], m[3]) : iso(m[3], m[2], m[1]);
  if (/^4\d{4}(\.\d+)?$/.test(t)) return plus('1899-12-30', Math.floor(Number(t)));                                     // a spreadsheet's own count of days
  return '';
}
function plus(d, n) { var t = new Date(new Date(d + 'T00:00:00Z').getTime() + n * 86400000); return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), true); }

// ── CSV ──
function table(text, sep) {
  var rows = [], row = [], cell = '', quoted = false;
  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    if (quoted) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += ch; }
    else if (ch === '"' && !cell.replace(/^[=\s]+/, '')) { quoted = true; cell = ''; }
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(function (r) { return r.map(function (c) { return c.replace(/^\s*'(?=\d)/, '').trim(); }); });
}
// the headings banks use, most telling first
var HEADS = {
  date: ['date', 'posting date', 'posted date', 'post date', 'entry date', 'booking date', 'transaction date', 'trans date', 'txn date', 'tran date', 'trx date', 'date time', 'transaction date time', 'transaction date and time',
         'tarikh', 'tarikh urus niaga', 'tarikh urusniaga', 'tarikh transaksi', 'tarikh masuk', 'value date', 'tarikh nilai'],
  text: ['description', 'transaction description', 'transaction details', 'transaction detail', 'details', 'detail', 'particulars', 'narration', 'narrative', 'transaction', 'transactions', 'butiran', 'butir urusniaga', 'butir urus niaga',
         'butiran urus niaga', 'butiran urusniaga', 'butiran transaksi', 'keterangan', 'keterangan urus niaga', 'penerangan', 'perihal', 'urus niaga', 'urusniaga', 'transaksi', 'payment details', 'transaction remarks', 'transaction remark',
         'remarks', 'remark', 'memo', 'label', 'description 1', 'description 2', 'transaction description 1', 'transaction description 2', 'other payment details'],
  ref: ['reference', 'reference no', 'reference number', 'ref no', 'ref', 'transaction reference', 'transaction ref', 'transaction reference no', 'transaction ref no', 'customer reference', 'customer ref', 'your reference', 'recipient reference',
        'reference 1', 'reference 2', 'ref 1', 'ref 2', 'bank reference', 'cheque no', 'cheque number', 'chq no', 'cheque', 'cheque ref no', 'cheque no ref no', 'no rujukan', 'rujukan', 'no cek'],
  name: ['payee', 'payee name', 'payer', 'payer name', 'beneficiary', 'beneficiary name', 'sender', 'sender name', 'sender beneficiary', 'sender recipient name', 'sender s beneficiary s name', 'sender beneficiary name', 'sender receiver name',
         'beneficiary payer name', 'counterparty', 'counterparty name', 'counter party', 'counter party name', 'partner', 'partner name', 'customer name', 'name', 'nama', 'nama penerima'],
  account: ['beneficiary account', 'beneficiary account no', 'beneficiary account number', 'counterparty account', 'counterparty account no', 'counterparty account number', 'sender account', 'sender account no', 'partner account',
            'partner account number', 'payee account', 'payee account number', 'bank account number'],
  debit: ['debit', 'debit amount', 'debits', 'withdrawal', 'withdrawals', 'withdrawal amount', 'withdrawal debit', 'withdrawals debit', 'debit withdrawal', 'money out', 'paid out', 'payment', 'payments', 'dr', 'amount dr', 'dr amount',
          'out', 'debit dr', 'amaun debit', 'pengeluaran', 'keluar', 'wang keluar'],
  credit: ['credit', 'credit amount', 'credits', 'deposit', 'deposits', 'deposit amount', 'deposit credit', 'deposits credit', 'credit deposit', 'money in', 'paid in', 'receipt', 'receipts', 'cr', 'amount cr', 'cr amount', 'in', 'credit cr',
           'kredit', 'amaun kredit', 'simpanan', 'masuk', 'wang masuk'],
  amount: ['amount', 'transaction amount', 'txn amount', 'amaun', 'amaun urus niaga', 'amaun urusniaga', 'amaun transaksi', 'jumlah', 'jumlah urusniaga', 'jumlah urus niaga', 'net amount', 'amount debit credit', 'amount credit debit'],
  mark: ['dr cr', 'cr dr', 'debit credit', 'credit debit', 'd c', 'c d', 'dc', 'indicator', 'dr cr indicator', 'debit credit indicator', 'transaction type', 'type', 'sign'],
  balance: ['balance', 'running balance', 'statement balance', 'account balance', 'ledger balance', 'closing balance', 'balance amount', 'baki', 'baki penyata', 'available balance'],
  own: ['account', 'account no', 'account number', 'account no number', 'no akaun', 'nombor akaun'],
  uid: ['transaction id', 'unique id', 'fitid', 'bank transaction id', 'journal no', 'trace no']
};
function heads(row) {                                        // {kind: [columns, the most telling first]} of a row that may be the headings
  var out = {};
  row.forEach(function (c, i) {
    var w = words(c);
    if (!w || w.length > 45) return;
    for (var k in HEADS) { var at = HEADS[k].indexOf(w); if (at >= 0) { (out[k] = out[k] || []).push([at, i]); return; } }
  });
  for (var k in out) out[k] = out[k].sort(function (a, b) { return k === 'text' || k === 'ref' ? a[1] - b[1] : a[0] - b[0]; }).map(function (x) { return x[1]; });
  return out;
}
var fits = function (h) { return h.date && (h.amount || h.debit || h.credit); };
var LAYOUT = {date: 'l_date', text: 'l_text', ref: 'l_ref', amount: 'l_amount', debit: 'l_debit', credit: 'l_credit', balance: 'l_balance', name: 'l_name', account: 'l_account', mark: 'l_mark'};
function chosen(row) {                                       // the columns a layout names, by their heading or their number; null when a heading of it is not in this row
  var out = {}, any = 0;
  for (var k in LAYOUT) {
    var want = str(input[LAYOUT[k]]);
    if (!want) continue;
    var cols = [];
    want.split(/[;,+]/).map(tidy).filter(Boolean).forEach(function (w) {
      if (/^\d{1,2}$/.test(w)) cols.push(Number(w) - 1);
      else { var at = row.map(words).indexOf(words(w)); if (at < 0) cols = null; else if (cols) cols.push(at); }
    });
    if (!cols) return null;
    if (cols.length) { out[k] = cols; any++; }
  }
  return any ? out : null;
}
function csv(text) {
  var order = {'DD/MM/YYYY': 'DMY', 'MM/DD/YYYY': 'MDY', 'YYYY-MM-DD': 'YMD'}[str(input.l_format)] || '', skip = Math.max(0, Math.round(Number(str(input.l_skip)) || 0));
  var seps = {Comma: ',', Semicolon: ';', Tab: '\t', Bar: '|'}[str(input.l_sep)], best = null, planned = false;
  for (var k in LAYOUT) if (str(input[LAYOUT[k]])) planned = true;
  var layout = planned, look = function (sep) {
    if (best) return;
    var rows = table(text, sep);
    for (var i = skip; i < Math.min(rows.length, skip + 60); i++) {
      if (rows[i].length < 2) continue;
      var h = planned ? chosen(rows[i]) : heads(rows[i]);
      if (h && !planned && h.mark && !h.amount && !h.debit && !h.credit && rows.slice(i + 1, i + 6).some(function (r) { return money(r[h.mark[0]]).ok; })) { h.amount = h.mark; delete h.mark; }   // "Debit/Credit" over the amounts
      if (h && fits(h)) { best = {rows: rows, at: i, cols: h}; return; }
    }
  };
  (seps ? [seps] : [',', ';', '\t', '|']).forEach(look);
  if (!best && layout) { planned = false; skip = 0; [',', ';', '\t', '|'].forEach(look); }                               // another file of the same bank: known by its own headings
  if (!best) {
    if (layout) return {why: 'The columns of the layout for this journal are not in the file. Compare them with its first lines.'};
    return {why: 'The columns of this file were not recognised: a date and an amount (or money in and money out) are needed. Give the headings of its columns in Bank File Layouts, then load it again.'};
  }
  var cols = best.cols, rows = best.rows, first = function (r, k) { return cols[k] ? r[cols[k][0]] || '' : ''; };
  var all = function (r, k) { return uniq((cols[k] || []).map(function (c) { return tidy(r[c]); })).join(' '); };
  var body = rows.slice(best.at + 1);
  if (planned && !/\D/.test(str(input.l_date)) && day(first(rows[best.at], 'date'), order || 'DMY', input.day)) body = rows.slice(best.at);  // columns by number: the first row may be a transaction
  if (!order) {                                              // day and month: written, or shown by a day past the twelfth
    var dm = 0, md = 0;
    body.forEach(function (r) { var m = /^(\d{1,2})[-\/. ](\d{1,2})[-\/. ]\d{2,4}/.exec(first(r, 'date')); if (m) { if (Number(m[1]) > 12) dm++; if (Number(m[2]) > 12) md++; } });
    order = md > dm ? 'MDY' : 'DMY';
  }
  var got = {items: [], own: '', cur: '', start: null, end: null, kind: 'CSV', note: ''}, unsure = 0, bad = [];
  var last_of = function (r) { return r.map(money).filter(function (x) { return x.ok; }).pop(); };
  rows.slice(0, best.at).forEach(function (r) {              // what stands above the columns
    var line = r.join(' ');
    if (!got.own && /acc(oun)?t|akaun|a\/c/i.test(line)) { var m = /(\d[\d -]{6,}\d)/.exec(line.replace(/\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}/g, '')); if (m) got.own = digits(m[1]); }
    var cur = /(currency|mata ?wang)\W+([A-Z]{3})\b/i.exec(line); if (cur) got.cur = cur[2].toUpperCase();
    if (!/balance|baki/i.test(line)) return;
    var v = last_of(r); if (!v) return;
    if (/opening|beginning|awal|brought/i.test(line)) got.start = v.c; else if (/closing|ending|akhir/i.test(line)) got.end = v.c;
  });
  var OPENS = /\b(balance|baki)\b.*(b\/?f|brought)|\b(opening|beginning)\b.*\bbalance|baki awal|^b\/f\b/i, CLOSES = /\b(closing|ending)\b.*\bbalance|baki akhir|\b(balance|baki)\b.*(c\/?f|carried)|^c\/f\b/i;
  body.forEach(function (r) {
    if (!r.join('').trim()) return;
    var when = day(first(r, 'date'), order, input.day), said_ = all(r, 'text'), a = money(first(r, 'amount')), d = money(first(r, 'debit')), c = money(first(r, 'credit')), b = money(first(r, 'balance'));
    var moved = a.ok && a.c || d.ok && d.c || c.ok && c.c, line = said_ || r.join(' '), opens = OPENS.test(line);
    if ((opens || CLOSES.test(line)) && !(moved && b.ok)) { var v = b.ok ? b : last_of(r); if (v) { if (opens) got.start = v.c; else got.end = v.c; } return; }
    if (!when) {
      if (!moved && said_ && !first(r, 'date') && got.items.length && !/^(total|jumlah)\b/i.test(said_)) { var last = got.items[got.items.length - 1]; last.label = tidy(last.label + ' ' + said_); }   // a text that goes on in the next line
      else if (moved && first(r, 'date') && !/total|jumlah/i.test(r.join(' '))) bad.push(first(r, 'date'));
      return;
    }
    if (!moved) return;
    var cents = (c.ok ? c.c : 0) - (d.ok ? Math.abs(d.c) : 0), mark = words(first(r, 'mark'));
    if (!cents) {
      cents = a.c;
      if (/^(d|dr|debit|withdrawal|out)$/.test(mark)) cents = -Math.abs(a.c); else if (/^(c|cr|credit|kredit|deposit|in)$/.test(mark)) cents = Math.abs(a.c); else if (!a.s) unsure++;
    }
    got.items.push({date: when, c: cents, label: said_, ref: all(r, 'ref'), name: tidy(first(r, 'name')), account: tidy(first(r, 'account')), uid: tidy(first(r, 'uid')), b: b.ok ? b.c : null, own: digits(first(r, 'own'))});
  });
  if (bad.length) return {why: bad.length + ' line' + (bad.length === 1 ? ' has' : 's have') + ' a date that could not be read, such as "' + bad[0].slice(0, 20) + '". Give the date format in Bank File Layouts, then load it again.'};
  var n = got.items.length, owns = uniq(got.items.map(function (x) { return x.own; }));
  if (owns.length === 1 && (n > 1 || same(owns[0], input.own))) got.own = got.own || owns[0];
  else if (owns.length && !cols.account) got.items.forEach(function (x) { x.account = x.own; });
  // amounts without a sign: the balance tells which way each went
  if (n && unsure === n) {
    var solved = [1, -1].some(function (way) {
      var a = way === 1 ? got.items.slice() : got.items.slice().reverse(), signs = [], from = got.start;
      for (var i = 0; i < n; i++) {
        var was = i ? a[i - 1].b : from, move = was === null || a[i].b === null ? null : a[i].b - was;
        if (move === null ? i : Math.abs(move) !== Math.abs(a[i].c)) return false;
        signs.push(move === null ? 0 : move < 0 ? -1 : 1);
      }
      a.forEach(function (x, i) { if (signs[i]) x.c = signs[i] * Math.abs(x.c); });
      if (!signs[0]) got.note = 'The file does not say whether ' + show(Math.abs(a[0].c)) + ' on ' + told(a[0].date) + ' came in or went out: it was taken as money in.';
      return n > 1 || signs[0];
    });
    if (!solved) return {why: 'No amount in this file says whether the money came in or went out. Give its columns for money in and money out in Bank File Layouts, or load another format of your bank.'};
  }
  // the oldest first, as its balances follow each other; without balances as the days go
  var stable = function (a) { return a.map(function (x, i) { return [x, i]; }).sort(function (p, q) { return p[0].date < q[0].date ? -1 : p[0].date > q[0].date ? 1 : p[1] - q[1]; }).map(function (p) { return p[0]; }); };
  var starts = function (a) {                                 // what the balances of the lines say the file started with: null when they differ
    var sum = 0, from = null, ok = true;
    a.forEach(function (x) { sum += x.c; if (x.b === null) return; if (from === null) from = x.b - sum; else if (from !== x.b - sum) ok = false; });
    return ok ? from : null;
  };
  var back = got.items.slice().reverse(), ways = [got.items, back, stable(got.items), stable(back)], good = got.items.filter(function (x) { return x.b !== null; }).length > 1 ? ways.filter(function (a) { return starts(a) !== null; })[0] : null;
  got.items = good || (n > 1 && got.items[0].date > got.items[n - 1].date ? back : got.items);
  var from = starts(got.items);
  if (from !== null) { got.start = from; got.end = got.items.reduce(function (s, x) { return s + x.c; }, from); }
  return got;
}

// ── OFX ──
function plain(v) { return tidy(str(v).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, function (_, x) { return String.fromCharCode(parseInt(x, 16)); })
  .replace(/&#(\d+);/g, function (_, x) { return String.fromCharCode(Number(x)); }).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')); }
function ofx(text) {
  var tag = function (block, name) { var m = new RegExp('<' + name + '>([^<\\r\\n]*)', 'i').exec(block); return m ? plain(m[1]) : ''; };
  var parts = text.split(/<(?:CC)?STMTRS>/i).slice(1);
  if (!parts.length) parts = [text];
  var all = parts.map(function (p) {
    var got = {items: [], own: tag(p, 'ACCTID'), cur: tag(p, 'CURDEF').toUpperCase(), start: null, end: null, kind: 'OFX'};
    (p.split(/<STMTTRN>/i).slice(1)).forEach(function (b) {
      b = b.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0];
      var a = exact(tag(b, 'TRNAMT')), when = day(tag(b, 'DTPOSTED').slice(0, 8), 'YMD'), name = tag(b, 'NAME') || tag(b, 'PAYEE'), memo = tag(b, 'MEMO');
      if (!a.ok || !a.c || !when) return;
      got.items.push({date: when, c: a.c, label: tidy(name && memo && bare(memo).indexOf(bare(name)) !== 0 ? name + ': ' + memo : memo || name || tag(b, 'TRNTYPE')), ref: tag(b, 'CHECKNUM') || tag(b, 'REFNUM'), name: name, account: tag(b.split(/<BANKACCTTO>/i)[1] || '', 'ACCTID'),
                      uid: tag(b, 'FITID')});
    });
    var led = /<LEDGERBAL>([\s\S]*?)(<\/LEDGERBAL>|<AVAILBAL>|$)/i.exec(p), bal = led ? exact(tag(led[1], 'BALAMT')) : NONE;
    if (bal.ok) { got.end = bal.c; got.start = bal.c - got.items.reduce(function (s, x) { return s + x.c; }, 0); }
    if (got.items.length > 1 && got.items[0].date > got.items[got.items.length - 1].date) got.items.reverse();
    return got;
  });
  return one_of(all);
}
function one_of(all) {                                       // a file with several accounts: the journal's
  var mine = digits(input.own), hit = all.filter(function (g) { return mine && same(g.own, mine); });
  if (hit.length) all = hit;
  var accounts = uniq(all.map(function (g) { return g.own || ''; }));
  if (accounts.length > 1) return {why: 'The file holds ' + accounts.length + ' accounts (' + some(accounts.slice(0, 4)) + '). Give this journal its bank account, so the right one is taken.'};
  if (all.length < 2) return all[0] || {why: 'No statement was found in this file.'};
  var out = {items: [], own: all[0].own, cur: all[0].cur, start: all[0].start, end: all[all.length - 1].end, kind: all[0].kind};
  all.forEach(function (g) { out.items = out.items.concat(g.items); });
  return out;
}
function same(a, b) {                                        // two account numbers: leading zeros and a bank's or branch's digits in front aside
  a = digits(a).replace(/^0+/, ''); b = digits(b).replace(/^0+/, '');
  if (!a || !b) return false;
  var short_ = a.length < b.length ? a : b, long_ = a.length < b.length ? b : a;
  return a === b || (short_.length >= 6 && long_.slice(-short_.length) === short_);
}

// ── CAMT.053 ──
function xml(text) {                                         // a small reader: {n: name, t: text, k: [children]}, names without their prefix
  var root = {n: '', t: '', k: []}, stack = [root], re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^>]*>|<(\/?)([\w.:-]+)((?:\s+[\w.:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g, m;
  while ((m = re.exec(text))) {
    var top_ = stack[stack.length - 1];
    if (m[1] !== undefined) top_.t += m[1];
    else if (m[6] !== undefined) top_.t += m[6];
    else if (m[3]) {
      if (m[2]) { if (stack.length > 1) stack.pop(); }
      else {
        var node = {n: m[3].replace(/^.*:/, ''), t: '', k: [], a: {}};
        (m[4] || '').replace(/([\w.:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g, function (_, k, q, x, y) { node.a[k] = plain(x === undefined ? y : x); });
        top_.k.push(node);
        if (!m[5]) stack.push(node);
      }
    }
  }
  return root;
}
function every(node, path) {
  return path.split('/').reduce(function (nodes, name) { var out = []; nodes.forEach(function (n) { n.k.forEach(function (c) { if (c.n === name) out.push(c); }); }); return out; }, [node]);
}
function said(node) { var paths = Array.prototype.slice.call(arguments, 1); for (var i = 0; i < paths.length; i++) { var a = every(node, paths[i]); if (a.length && plain(a[0].t)) return plain(a[0].t); } return ''; }
function deep(node, name) { var out = []; (function go(n) { n.k.forEach(function (c) { if (c.n === name) out.push(c); go(c); }); })(node); return out; }
function camt(text) {
  var tree = xml(text), stmts = deep(tree, 'Stmt');
  if (!stmts.length) stmts = deep(tree, 'Rpt');
  if (!stmts.length) return {why: 'No statement was found in this file.'};
  return one_of(stmts.map(function (s) {
    var got = {items: [], own: said(s, 'Acct/Id/IBAN', 'Acct/Id/Othr/Id'), cur: said(s, 'Acct/Ccy'), start: null, end: null, kind: 'CAMT.053'}, bal = {};
    var signed = function (n) { var a = every(n, 'Amt')[0], v = a ? exact(plain(a.t)) : NONE; if (a && !got.cur && a.a.Ccy) got.cur = a.a.Ccy; return v.ok ? (said(n, 'CdtDbtInd') === 'DBIT' ? -1 : 1) * Math.abs(v.c) : null; };
    every(s, 'Bal').forEach(function (b) { var code = said(b, 'Tp/CdOrPrtry/Cd'), v = signed(b); if (v !== null && (!(code in bal) || code === 'CLBD')) bal[code] = v; });
    got.start = 'OPBD' in bal ? bal.OPBD : 'PRCD' in bal ? bal.PRCD : null; got.end = 'CLBD' in bal ? bal.CLBD : null;
    every(s, 'Ntry').forEach(function (e) {
      var state = said(e, 'Sts/Cd', 'Sts'), c = signed(e), when = day(said(e, 'BookgDt/Dt', 'BookgDt/DtTm', 'ValDt/Dt', 'ValDt/DtTm').slice(0, 10), 'YMD');
      if (state && state !== 'BOOK' || !c || !when) return;
      var sign = c < 0 ? -1 : 1, parts = [], own = said(e, 'AcctSvcrRef'), more = said(e, 'AddtlNtryInf');
      every(e, 'NtryDtls').forEach(function (d) { parts = parts.concat(every(d, 'TxDtls')); });
      var amounts = parts.map(function (p) { var a = every(p, 'Amt')[0] || every(p, 'AmtDtls/TxAmt/Amt')[0], v = a ? exact(plain(a.t)) : NONE; return v.ok ? Math.abs(v.c) : null; });
      var split = parts.length > 1 && amounts.indexOf(null) < 0 && amounts.reduce(function (x, y) { return x + y; }, 0) === Math.abs(c);
      (split ? parts : [parts[0] || {n: '', t: '', k: []}]).forEach(function (p, i) {
        var side = sign > 0 ? 'Dbtr' : 'Cdtr', note = every(p, 'RmtInf/Ustrd').map(function (x) { return plain(x.t); }).filter(Boolean).join(' '), strd = said(p, 'RmtInf/Strd/CdtrRefInf/Ref');
        var name = said(p, 'RltdPties/' + side + '/Nm', 'RltdPties/' + side + '/Pty/Nm'), end = said(p, 'Refs/EndToEndId'), uid = said(p, 'Refs/AcctSvcrRef', 'Refs/TxId') || (own && (split ? own + '/' + (i + 1) : own));
        got.items.push({date: when, c: split ? sign * amounts[i] : c, label: tidy(note || strd || said(p, 'AddtlTxInf') || more || name), ref: strd && note ? strd : /^(NOTPROVIDED|NONREF)?$/i.test(end) ? said(p, 'Refs/ChqNb', 'Refs/InstrId') : end, name: name,
                        account: said(p, 'RltdPties/' + side + 'Acct/Id/IBAN', 'RltdPties/' + side + 'Acct/Id/Othr/Id'), uid: uid || ''});
      });
    });
    if (got.items.length > 1 && got.items[0].date > got.items[got.items.length - 1].date) got.items.reverse();
    return got;
  }));
}

// ── MT940 ──
function mt940(text) {
  var tags = [];
  text.replace(/\r/g, '').replace(/^\{[^\n]*\{4:\n?/gm, '').split('\n').forEach(function (line) {
    var m = /^:(\d\d[A-Z]?):(.*)$/.exec(line);
    if (m) tags.push([m[1], m[2]]); else if (/^-(\}.*)?\s*$|^\{/.test(line)) return; else if (tags.length && line.trim()) tags[tags.length - 1][1] += '\n' + line;
  });
  var all = [], got = null, last = null, balance = function (v) { var m = /^([CD])(\d{6})([A-Z]{3})([\d,.]+)/.exec(v.trim()); return m ? {c: (m[1] === 'D' ? -1 : 1) * Math.abs(exact(m[4].replace(/\.(?=.*,)/g, '')).c), cur: m[3]} : null; };
  tags.forEach(function (t) {
    var k = t[0], v = t[1], m;
    if (k === '20') { got = {items: [], own: '', cur: '', start: null, end: null, kind: 'MT940'}; all.push(got); last = null; return; }
    if (!got) { got = {items: [], own: '', cur: '', start: null, end: null, kind: 'MT940'}; all.push(got); }
    if (k === '25' || k === '25P') { got.own = v.split('\n')[0].split('/').pop().trim(); var c3 = /([A-Z]{3})$/.exec(got.own); if (c3) got.own = got.own.slice(0, -3).trim(); }
    else if (/^60/.test(k)) { m = balance(v); if (m) { got.start = m.c; got.cur = m.cur; } }
    else if (/^62/.test(k)) { m = balance(v); if (m) got.end = m.c; last = null; }
    else if (k === '61') {
      m = /^(\d{6})(\d{4})?(R?[CD]|E[CD])([A-Z])?(\d[\d.]*,\d*|\d+\.\d\d?)\s*([A-Z][A-Z0-9]{3})?([^\n]*?)(?:\/\/([^\n]*))?(?:\n([\s\S]*))?$/.exec(v.trim());
      last = null;
      if (!m) { got.bad = (got.bad || 0) + 1; return; }
      var y = Number(m[1].slice(0, 2)), mo = Number(m[1].slice(2, 4)), when = iso(y, mo, m[1].slice(4, 6));
      if (m[2]) { var em = Number(m[2].slice(0, 2)); when = iso(y + (em === 1 && mo === 12 ? 1 : em === 12 && mo === 1 ? -1 : 0), em, m[2].slice(2, 4)) || when; }
      var amount = Math.abs(exact(m[5].replace(/\.(?=.*,)/g, '')).c), out = /^(D|RC|ED)$/.test(m[3]), ref = tidy(m[7]);
      last = {date: when, c: out ? -amount : amount, label: '', ref: /^NONREF$/i.test(ref) ? '' : ref, name: '', account: '', uid: tidy(m[8]), more: tidy(m[9])};
      if (amount) got.items.push(last);
    } else if (k === '86' && last) {
      var flat = v.replace(/\n/g, ''), f = {};
      if (/^\d{3}\?|\?20/.test(flat)) {
        flat.replace(/\?(\d\d)([^?]*)/g, function (_, n, x) { f[n] = x; });
        var say = ''; ['20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '60', '61', '62', '63'].forEach(function (n) { if (f[n]) say += f[n]; });
        last.label = tidy(say) || tidy(f['00']); last.name = tidy((f['32'] || '') + (f['33'] || '')); last.account = tidy(f['31']);
      } else if (/^\/[A-Z]{2,5}\//.test(flat)) {
        flat.replace(/\/(NAME|BENM|ORDP|CNTP|REMI|EREF|IREF|IBAN|ACCW|INFO|USTD|TRTP|BIC)\/(.*?)(?=\/(?:NAME|BENM|ORDP|CNTP|REMI|EREF|IREF|IBAN|ACCW|INFO|USTD|TRTP|BIC)\/|$)/g, function (_, n, x) { f[n] = x.replace(/^\/+|\/+$/g, ''); });
        if (f.CNTP) { var p = f.CNTP.split('/'); last.account = tidy(p[0]); last.name = tidy(p[2]); }
        last.name = last.name || tidy(f.NAME); last.account = last.account || tidy(f.IBAN || f.ACCW); last.label = tidy((f.REMI || '').replace(/^US?TD\/+/, '')) || tidy(f.USTD || f.INFO || f.TRTP); if (f.EREF && !/^NOTPROVIDED$/i.test(f.EREF)) last.ref = last.ref || tidy(f.EREF);
      } else last.label = tidy(v.replace(/\n/g, ' '));
    }
  });
  if (!all.length) return {why: 'No statement was found in this file.'};
  var broken = all.reduce(function (s, g) { return s + (g.bad || 0); }, 0);
  if (broken) return {why: broken + ' statement line' + (broken === 1 ? '' : 's') + ' of this file could not be read.'};
  all.forEach(function (g) { g.items.forEach(function (x) { x.label = x.label || x.more || x.name; }); });
  return one_of(all);
}

// ── the file as a whole ──
var MOST = 200;                                              // a list step makes a hundred records at a time, and there are two
function unreadable(name) {
  if (/\.(xlsx?|xlsm|xlsb|ods|numbers)$/i.test(name)) return 'This is a spreadsheet. Open it and save it as CSV, then load that file.';
  if (/\.(pdf|jpe?g|png|docx?|zip)$/i.test(name)) return 'This kind of file cannot be read. Download the statement from your bank as CSV, OFX, CAMT.053 or MT940.';
  return '';
}
function parse() {
  var raw = str(input.text) ? input.text : input.xml, text = typeof raw === 'object' ? JSON.stringify(raw) : String(raw === undefined || raw === null ? '' : raw), name = str(input.name), status = str(input.status);
  var came = /^2\d\d(\.0+)?$/.test(status);
  if (status && !came) return {why: 'The file could not be opened (' + status + '). Press Load File once more.'};
  text = text.replace(/\u0000/g, '').replace(/^[\ufeff\ufffd]+/, '').replace(/\r\n?/g, '\n');                          // two bytes a letter, a mark in front, lines of any system
  var why = unreadable(name) || (/^PK\u0003\u0004/.test(text) ? unreadable('a.xlsx') : /^%PDF/.test(text) ? unreadable('a.pdf') : text.trim() ? '' : came ? 'The file is empty.' : 'The file could not be opened. Press Load File once more.');
  if (why) return {why: why};
  var got = /<([\w.-]+:)?(BkToCstmrStmt|BkToCstmrAcctRpt)\b/.test(text) ? camt(text) : /OFXHEADER|<OFX>/i.test(text) ? ofx(text) : /^:6[01][FM]?:/m.test(text) ? mt940(text) : csv(text);
  if (got.why) return got;
  if (!got.items.length) return {why: 'No transactions were found in this file.'};
  if (got.items.length > MOST) return {why: 'The file has ' + got.items.length + ' transactions. At most ' + MOST + ' can be loaded at a time: download a shorter period.'};
  if (digits(input.own) && digits(got.own) && !same(got.own, input.own)) return {why: 'This file is of account ' + str(got.own) + ', but the journal of this statement has account ' + str(input.own) + '.'};
  if (got.cur && str(input.currency) && got.cur !== str(input.currency)) return {why: 'This file is in ' + got.cur + ', but the journal of this statement is in ' + str(input.currency) + '.'};
  var days = got.items.map(function (x) { return x.date; }).sort();
  got.first = days[0]; got.last = days[days.length - 1];
  return got;
}
function read() {
  var got = parse();
  if (got.why) return {ok: '0', why: got.why + ' Nothing was loaded.', count: '0', first: '', last: '', half: '', after: '', key: ''};
  var span = Math.round((new Date(got.last + 'T00:00:00Z') - new Date(got.first + 'T00:00:00Z')) / 86400000), half = plus(got.first, Math.floor(span / 2));
  var days = Math.round((new Date(got.last + 'T00:00:00Z') - Date.UTC(2000, 0, 1)) / 86400000) + 1;               // as the workflow that keeps the Order key counts them
  return {ok: '1', why: '', count: String(got.items.length), first: got.first, last: got.last, half: half, after: plus(half, 1), key: String(days * 100000 + (Number(str(input.number)) || 0))};
}
function where() {
  var files = list(input.files).map(function (x) { return typeof x === 'object' && x ? str(x.url || x.fileUrl || x.downloadUrl || x.fileRealPath) : str(x); }).filter(Boolean), no = function (why, name) { return {ok: '0', url: '', name: name || '', why: why}; };
  if (!files.length) return no('Add the file of your bank to Bank File first.');
  var url = files[files.length - 1], m = /[?&]attname=([^&]*)/.exec(url), name = '';
  try { name = decodeURIComponent((m ? m[1] : url.split('?')[0].split('/').pop()).replace(/\+/g, ' ')); } catch (e) { name = m ? m[1] : ''; }
  return unreadable(name) ? no(unreadable(name) + ' Nothing was loaded.', name) : {ok: '1', url: url, name: name, why: ''};
}
function load() {
  var got = parse(), out = {ok: '0', one: [], two: [], count: '0', count2: '0', start: str(input.start), end: str(input.end), extref: str(input.extref), date: str(input.day).slice(0, 10), title: str(input.title), left: '0', say: ''}, number = str(input.number);
  if (got.why) { out.say = got.why + ' Nothing was loaded.'; return out; }
  // what this journal has in those days, each once
  var seen = {}, there = [], room = Math.round(Number(str(input.there)) || 0);
  ['', '2', '3', '4'].forEach(function (n) {
    var c = {}; ['id', 'day', 'amt', 'text', 'ref', 'uid', 'st'].forEach(function (k) { c[k] = list(input['x' + k + n]).map(str); });
    c.id.forEach(function (id, i) {
      if (!id || seen[id]) return;
      seen[id] = 1;
      there.push({day: (c.day[i] || '').slice(0, 10), c: money(c.amt[i]).c, text: bare((c.text[i] || '') + (c.ref[i] || '')), uid: c.uid[i] || '', st: c.st[i] || '', used: false});
    });
  });
  if (room > there.length) {
    out.say = 'This journal has ' + room + ' transactions between ' + told(got.first) + ' and ' + told(got.last) + ', too many to compare with the file. Nothing was loaded: download a shorter period.';
    return out;
  }
  var known = {}; there.forEach(function (x) { if (x.uid) known[x.uid] = x; });
  // before: what stands in the file ahead of this statement's own lines, loaded with another one; last: up to its last line
  var fresh = [], twice = 0, near = 0, before = 0, begun = false, last = 0, sum = 0;
  got.items.forEach(function (x, i) {
    x.label = (x.label || x.ref || x.name || 'Bank transaction').slice(0, 500); x.ref = x.ref.slice(0, 200); x.uid = x.uid.slice(0, 100); x.seq = i + 1;
    var key = bare(x.label + x.ref), hit = x.uid && known[x.uid] && !known[x.uid].used ? known[x.uid] : null;
    if (!hit) hit = there.filter(function (e) { return !e.used && e.day === x.date && e.c === x.c && e.text === key && !(e.uid && x.uid); })[0];
    sum += x.c;
    if (hit) { hit.used = true; twice++; } else fresh.push(x);
    if (!hit || number && hit.st === number) { begun = true; last = sum; } else if (!begun) before = sum;
  });
  fresh.forEach(function (x) { var e = there.filter(function (y) { return !y.used && y.day === x.date && y.c === x.c && !(y.uid && x.uid); })[0]; if (e) { e.used = true; near++; } });
  var cut = function (x) { return {date: x.date, amount: (x.c / 100).toFixed(2), label: x.label, ref: x.ref, name: x.name.slice(0, 200), account: x.account.slice(0, 60), uid: x.uid, seq: String(x.seq)}; };
  var file = (str(input.name) || 'The file') + ' (' + got.kind + ')', n = fresh.length, lines = function (k) { return k + ' transaction' + (k === 1 ? '' : 's'); };
  out.ok = '1'; out.extref = (out.extref || str(input.name)).slice(0, 200); out.one = fresh.slice(0, 100).map(cut); out.two = fresh.slice(100, 200).map(cut); out.count = String(out.one.length); out.count2 = String(out.two.length); out.left = String(twice);
  if (!n) { out.say = file + ': nothing was added, its ' + lines(got.items.length) + (got.items.length === 1 ? ' is' : ' are') + ' in this journal already.'; return out; }
  var days = fresh.map(function (x) { return x.date; }).sort(), total = function (a, way) { return a.reduce(function (s, x) { return s + (way && x.c * way < 0 ? 0 : x.c); }, 0); }, inn = total(fresh, 1), gone = -total(fresh, -1);
  out.say = file + ': ' + lines(n) + ' added, ' + (days[0] === days[n - 1] ? 'on ' + told(days[0]) : 'from ' + told(days[0]) + ' to ' + told(days[n - 1])) + (inn ? ', ' + show(inn) + ' in' : '') + (gone ? (inn ? ' and ' : ', ') + show(gone) + ' out' : '') + '.' +
    (twice ? ' ' + twice + (twice === 1 ? ' was' : ' were') + ' loaded before and left out.' : '') + (got.note ? ' ' + got.note : '') +
    (near ? ' ' + near + (near === 1 ? ' has' : ' have') + ' the date and amount of a transaction that was there with another text: look whether it is the same one.' : '');
  // its date, and the reference saving gave it with that date
  var empty = !(Number(str(input.mine)) > 0), until = days[n - 1], named = str(input.prefix) + ' Statement ';
  if (empty && (out.title === named + told(out.date) || out.title === named + out.date)) out.title = named + told(until);
  if (empty || until > out.date) out.date = until;
  // the balances. Saving fills in an empty Starting Balance with what the statement before it ends at (`was`), and an empty Ending Balance with the same: neither was typed
  var all = total(got.items), start = got.start, end = got.end, a = money(input.start).c, b = money(input.end).c, has = money(input.total).c, was = money(input.was).c, prior = str(input.before) === '' ? null : money(input.before).c;
  var typed = [a && a !== was, b && b !== a + has], fixed = function (c) { return (c / 100).toFixed(2); };
  if (start === null && end !== null) start = end - all;
  if (start === null) {
    var at = empty && !typed[0] ? prior || 0 : a, makes = at + has + total(fresh);
    out.start = fixed(at);
    if (!typed[1]) { out.end = fixed(makes); out.say += " The file gives no balances: Ending Balance is what the transactions add up to. Compare it with your bank's."; }
    else if (b !== makes) out.say += ' This statement ends at ' + show(b) + ', but its transactions make ' + show(makes) + '.';
    return out;
  }
  if (end !== null && start + all !== end) out.say += " The file's own balances do not add up: " + show(start) + ' and its transactions make ' + show(start + all) + ', but it says ' + show(end) + '.';
  var from = start + before, to = start + last;
  if (empty) {
    var other = [typed[0] && a !== from ? 'Starting Balance was ' + show(a) : '', typed[1] && b !== to ? 'Ending Balance was ' + show(b) : ''].filter(Boolean);
    out.start = fixed(from); out.end = fixed(to);
    if (other.length) out.say += ' ' + some(other) + (other.length > 1 ? ": they are the file's now." : ": it is the file's now.");
    if (prior !== null && prior !== from) out.say += ' The statement before it ends at ' + show(prior) + ', but this one starts at ' + show(from) + ': look whether a statement between them is missing.';
    return out;
  }
  if (!a && from) out.start = (from / 100).toFixed(2); else if (a !== from) out.say += ' This statement starts at ' + show(a) + ', but the file at ' + show(from) + ': look whether a statement before it is missing.';
  if (!b || b === a + has) { if (b !== to) out.end = (to / 100).toFixed(2); } else if (b !== to) out.say += ' This statement ends at ' + show(b) + ', but the file at ' + show(to) + '.';
  return out;
}
var MODE = str(input.mode);
output = MODE === 'where' ? where() : MODE === 'read' ? read() : MODE === 'load' ? load() : MODE === 'parse' ? parse() : {};
