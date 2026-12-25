// When can each open work order run? One after the other, from the order's start or now, in the hours of its work center and not while other work is planned there.
// In: start, now; runningTo (planned end of its work in progress, the rest comes after it); id, center, minutes (the open work orders in their order); busyCenter, busyFrom, busyTo (work planned for other orders);
//   wc, wcHours (each work center and its schedule); day, dayFrom, dayTo, dayHours, daySchedule (the hours of the schedules; a day with only a number of hours has them around noon). Out: plan {work order: [start, end]} as text, any '1' or '0',
//   say (why there is no plan).
function list(v) { if (Array.isArray(v)) return v; if (v === undefined || v === null || v === '') return []; if (typeof v === 'string' && v.charAt(0) === '[') { try { return JSON.parse(v); } catch (e) {} } return [v]; }
function text(v) { if (Array.isArray(v)) v = v[0]; if (v && typeof v === 'object') v = v.value || v.key || ''; var s = v === undefined || v === null ? '' : String(v).trim(); if (s.charAt(0) === '[') { try { return text(JSON.parse(s)); } catch (e) {} } return s; }
function mins(v) { var m = /^(\d{4})-(\d\d?)-(\d\d?)[ T](\d\d?):(\d\d)/.exec(text(v)); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) / 60000 : NaN; }
function clock(v) { var m = /(\d\d?):(\d\d)/.exec(text(v)); return m ? +m[1] * 60 + +m[2] : NaN; }
function show(t) { return new Date(t * 60000).toISOString().slice(0, 16).replace('T', ' '); }
var DAYS = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6, '7effb038': 0, '6d134196': 1, e300698c: 2, '183ab0f2': 3, de91f46e: 4, '943e51cc': 5, d88b08b7: 6 };
var hours = {}, days = list(input.day), froms = list(input.dayFrom), tos = list(input.dayTo), sched = list(input.daySchedule), sums = list(input.dayHours), i;
for (i = 0; i < days.length; i++) { var d = text(days[i]), n = DAYS[d] !== undefined ? DAYS[d] : DAYS[d.slice(0, 8)], a = clock(froms[i]), b = clock(tos[i]), k = text(sched[i]), z = parseFloat(text(sums[i])) || 0;
  if (isNaN(a) && isNaN(b) && z > 0) { z = Math.min(z, 24) * 60; a = Math.round(720 - z / 2); b = Math.round(720 + z / 2); }
  if (n === undefined || !k || isNaN(a) || isNaN(b)) continue; if (b <= a) b = 1440; (hours[k] = hours[k] || [[], [], [], [], [], [], []])[n].push([a, b]); }
for (var h in hours) hours[h].forEach(function (x) { x.sort(function (p, q) { return p[0] - q[0]; }); });
var of = {}, wc = list(input.wc), wh = list(input.wcHours); for (i = 0; i < wc.length; i++) of[text(wc[i])] = text(wh[i]);
var busy = {}, bc = list(input.busyCenter), bf = list(input.busyFrom), bt = list(input.busyTo);
for (i = 0; i < bc.length; i++) { var f = mins(bf[i]), t = mins(bt[i]); if (f < t) (busy[text(bc[i])] = busy[text(bc[i])] || []).push([f, t]); }
function slot(from, need, week, taken) {
  var rest = need, first = null, day0 = Math.floor(from / 1440);
  for (var g = 0; g < 700; g++) { var base = (day0 + g) * 1440, open = week ? week[(day0 + g + 4) % 7] : [[0, 1440]];
    for (var j = 0; j < open.length; j++) { var s = Math.max(base + open[j][0], from), e = base + open[j][1];
      while (s < e) { var one = first === null ? s : first, till = Math.min(e, s + rest), hit = 0;
        taken.forEach(function (x) { if (x[0] < till && x[1] > one) hit = Math.max(hit, x[1]); });
        if (!hit) { if (first === null) first = s; if (e - s >= rest) return [first, s + rest]; rest -= e - s; break; }
        first = null; rest = need; s = Math.max(hit, s); if (s < e) continue; break; } } }
  return null;
}
var ids = list(input.id), centers = list(input.center), long = list(input.minutes), now = mins(input.now), start = mins(input.start), cur = isNaN(start) ? now : Math.max(start, now), under = list(input.runningTo), plan = {}, say = ids.length ? '' : 'There is no open work order to plan.';
for (i = 0; i < under.length; i++) { var u = mins(under[i]); if (u > cur) cur = u; }
for (i = 0; i < ids.length && !say; i++) { var c = text(centers[i]), w = of[c] ? hours[of[c]] : null, need = Math.max(1, Math.ceil(parseFloat(String(text(long[i])).replace(/,/g, '')) || 0));
  if (of[c] && !w) { say = 'The working hours of a work center have no days yet. Add them, or empty Working Hours on the work center.'; break; }
  var r = slot(cur, need, w, busy[c] || []); if (!r) { say = 'No free time was found for a work order. Check the working hours of its work center.'; break; }
  plan[text(ids[i])] = [show(r[0]), show(r[1])]; (busy[c] = busy[c] || []).push(r); cur = r[1]; }
output = { plan: JSON.stringify(say ? {} : plan), any: say ? '0' : '1', say: say || '-' };
