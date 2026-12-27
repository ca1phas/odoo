// Time off: whom a mandatory day is for, and a request that more than one allocation has to cover (offforms.py). Odoo 20.0: hr_holidays/models/hr_employee.py
// `_get_mandatory_days`, `_get_consumed_leaves`. Offline cases: node nocoly/build/offforms_check.js. Days are numbers, day 1 is 1 January 2000.
//
// mode 'whom'       what a mandatory day says about whom it is for, kept as text: "co:<id>;d:<id>,<id>;j:<id>;". In: company, departments, jobs (record ids). Out: text
// mode 'names'      the complete names of a department and all above it: "A / B" gives "A" and "A / B". In: name. Out: n1 … n8, the nearest first; one nobody has where there is none
// mode 'mandatory'  is one of those days for this employee? In: days (their texts), company, departments (theirs and all above it), job. Out: theirs '1' / '0'.
//                   As in Odoo: no job named or theirs, and no department named or one of theirs. An employee without a job is held to every job's days (Odoo as well)
// mode 'parts'      a request no allocation covers alone, cut where one allocation has no more and the next one goes on. In: ids, starts, ends, numbers, numberhours, free,
//                   freehours, hows of the allocations; own (the one this request holds), ownused, ownusedhours (all open requests on it); unit, days, hours, byday
//                   ("9873:8,9874:4"), period, periodto, half, negative, excess. Out: several '1' / '0', allocation, endday, days, hours, byday,
//                   text, rest (what `rest` reads)
// mode 'rest'       the requests the rest becomes, three at most. In: rest, periodto, hourto (as asked for), morning, afternoon (keys). Out: end, period, hour (of the first part);
//                   for i = 1 to 3 more<i> '1' / '0', allocation<i>, start<i>, end<i>, period<i>, hour<i>, text<i>
var BASE = Date.UTC(1999, 11, 31), DAY = 86400000, NIL = '00000000-0000-0000-0000-000000000000', MOST = 4;
function cells(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
function one(v) { var c = cells(v)[0]; return c === undefined || c === null ? '' : String(c.name || c).trim(); }
function num(v) { return Number(String(v === undefined || v === null ? '' : v).replace(/,/g, '')) || 0; }
function round(n) { return Math.round(n * 100) / 100; }
function on(v) { return /^(1|1\.0+|true)$/i.test(one(v)); }
function iso(n) { return new Date(BASE + n * DAY).toISOString().slice(0, 10); }
function said(n) { var d = new Date(BASE + n * DAY); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }
function ids(v) { return cells(v).map(function (x) { return String(x === null ? '' : x).trim(); }).filter(Boolean); }

function whom() { return { text: 'co:' + ids(input.company).join(',') + ';d:' + ids(input.departments).join(',') + ';j:' + ids(input.jobs).join(',') + ';' }; }

function names() {                                       // a search takes several values from several outputs, not from a list
  var parts = one(input.name).split(' / '), out = {};
  for (var i = 1; i <= 8; i++) { var n = parts.length - i + 1; out['n' + i] = parts[0] && n > 0 ? parts.slice(0, n).join(' / ') : NIL; }
  return out;
}

function mandatory() {
  var mine = ids(input.departments), job = one(input.job), company = one(input.company);
  function part(t, k) { var m = new RegExp('(?:^|;)' + k + ':([^;]*);').exec(t); return m && m[1] ? m[1].split(',') : []; }
  var hit = cells(input.days).some(function (t) {
    t = String(t || '');
    if (!/^co:/.test(t)) return false;
    var co = part(t, 'co'), d = part(t, 'd'), j = part(t, 'j');
    return (!co.length || !company || co.indexOf(company) >= 0) && (!j.length || !job || j.indexOf(job) >= 0)
      && (!d.length || d.some(function (x) { return mine.indexOf(x) >= 0; }));
  });
  return { theirs: hit ? '1' : '0' };
}

function parts() {
  var none = { several: '0', allocation: '', endday: '0', days: '0', hours: '0', byday: '', text: '', rest: '' };
  var unit = one(input.unit).toLowerCase(), hourly = unit === 'hours', total = num(one(input.days));
  var list = one(input.byday).split(',').filter(function (p) { return /^\d+:/.test(p); }).map(function (p) { var x = p.split(':'); return { day: Number(x[0]), hours: num(x[1]), days: 1 }; });
  if (list.length < 2 || on(input.half)) return none;
  if (unit === 'half-day') {
    if (/^afternoon$/i.test(one(input.period))) list[0].days = 0.5;
    if (/^morning$/i.test(one(input.periodto))) list[list.length - 1].days = 0.5;
    var most = Math.max.apply(null, list.map(function (x) { return x.hours; }));
    if (Math.abs(sum(list, 'days') - total) > 0.001) list.forEach(function (x) { x.days = x.hours <= 0.75 * most ? 0.5 : 1; });
  }
  if (!hourly && Math.abs(sum(list, 'days') - total) > 0.001) return none;       // its days cannot be told apart
  function sum(l, k) { return l.reduce(function (n, x) { return n + x[k]; }, 0); }
  function weight(x) { return hourly ? x.hours : x.days; }

  var from = cells(input.starts), to = cells(input.ends), given = cells(hourly ? input.numberhours : input.numbers), free = cells(hourly ? input.freehours : input.free);
  var hows = cells(input.hows), own = one(input.own), mine = hourly ? num(one(input.hours)) : total;
  var all = ids(input.ids).map(function (id, i) {
    var left = num(free[i]);
    if (id === own) left = num(given[i]) - (num(one(hourly ? input.ownusedhours : input.ownused)) - mine);     // its own days are not in the way
    return { id: id, from: num(from[i]), to: num(to[i]) || 999999, left: round(left), accrual: /^accrual/i.test(String(hows[i] || '')) };
  });
  all.sort(function (a, b) { return a.to - b.to || (a.accrual ? 0 : 1) - (b.accrual ? 0 : 1); });   // Odoo: what ends first, then what is earned, then the others
  var whole = sum(list, hourly ? 'hours' : 'days');
  if (all.some(function (a) { return a.from <= list[0].day && a.to >= list[list.length - 1].day && a.left >= whole - 0.001; })) return none;     // one has enough: not cut in two
  function cut(spare) {
    var left = {}, out = [], now = null;
    all.forEach(function (a) { left[a.id] = a.left; });
    for (var i = 0; i < list.length; i++) {
      var x = list[i], w = weight(x), pick = null;
      var fits = function (a, more) { return a.from <= x.day && a.to >= x.day && left[a.id] + more >= w - 0.001; };
      if (now && fits(now, 0)) pick = now;
      if (!pick) pick = all.filter(function (a) { return fits(a, 0); })[0];
      if (!pick && spare > 0) pick = now && fits(now, spare) ? now : all.filter(function (a) { return fits(a, spare); })[0];
      if (!pick) return null;
      left[pick.id] = round(left[pick.id] - w);
      if (pick !== now) out.push({ a: pick, list: [] });
      now = pick; out[out.length - 1].list.push(x);
    }
    return out;
  }
  var got = cut(0) || (on(input.negative) ? cut(num(one(input.excess))) : null);
  if (!got || got.length < 2 || got.length > MOST) return none;
  function much(l) { var n = round(sum(l, hourly ? 'hours' : 'days')); return n + (hourly ? ' hour' : ' day') + (n === 1 ? '' : 's'); }
  function until(a) { return a.to < 999999 ? 'the allocation that ends on ' + said(a.to) : 'an allocation without an end'; }
  var first = got[0].list, last = first[first.length - 1], start = list[0].day;
  var rest = got.slice(1).map(function (g) {
    var b = g.list[0].day, e = g.list[g.list.length - 1].day;
    return { a: g.a.id, s: iso(b), e: iso(e), t: much(g.list) + ' of a request from ' + said(start) + ', taken from ' + until(g.a) + '.' };
  });
  return { several: '1', allocation: got[0].a.id, endday: String(last.day), days: String(round(sum(first, 'days'))), hours: String(round(sum(first, 'hours'))),
    byday: first.map(function (x) { return x.day + ':' + x.hours; }).join(','),
    text: much(first) + ' of the ' + (hourly ? round(num(one(input.hours))) : round(total)) + ' asked for, taken from ' + until(got[0].a) + '. The rest is '
      + (rest.length === 1 ? 'a request of its own, from ' + said(got[1].list[0].day) + '.' : rest.length + ' requests of their own, from ' + got.slice(1).map(function (g) { return said(g.list[0].day); }).join(' and ') + '.'),
    rest: [iso(last.day), hourly ? 1 : 0].concat(rest.map(function (p) { return [p.a, p.s, p.e, p.t].join('|'); })).join(' ~ ') };        // plain text: a code step does not take JSON inside an input
}

function restOf() {
  var x = pieces(input.rest), was = one(input.periodto), morning = one(input.morning), afternoon = one(input.afternoon), l = x.r, out;
  var ends = !was ? '' : /^morning$/i.test(was) || was === morning ? morning : afternoon, late = was ? afternoon : '';
  out = { end: x.e, period: late, hour: x.h ? '23:59' : one(input.hourto) };
  for (var i = 1; i <= MOST - 1; i++) {
    var p = l[i - 1], final = i === l.length;
    out['more' + i] = p ? '1' : '0'; out['allocation' + i] = p ? p.a : NIL; out['start' + i] = p ? p.s : ''; out['end' + i] = p ? p.e : ''; out['text' + i] = p ? p.t : '';
    out['period' + i] = p ? (final ? ends : late) : ''; out['hour' + i] = p ? (final || !x.h ? one(input.hourto) : '23:59') : '';
  }
  return out;
}
function pieces(v) {
  var l = one(v).split(' ~ ');
  return { e: l[0], h: l[1] === '1', r: l.slice(2).map(function (p) { var c = p.split('|'); return { a: c[0], s: c[1], e: c[2], t: c[3] }; }) };
}

output = { whom: whom, names: names, mandatory: mandatory, parts: parts, rest: restOf }[input.mode]();
