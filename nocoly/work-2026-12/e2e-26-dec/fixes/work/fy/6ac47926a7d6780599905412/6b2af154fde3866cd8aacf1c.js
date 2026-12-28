// The next free number for a record whose number was given to another one at the same moment (numberonce.py).
// Every record that finds its number twice moves on, each by its place among those that hold it, so that no two end on the same one.
// Offline cases: node nocoly/build/numberonce_check.js
//
// In (text): self (the record's id), ids (those that hold the number, a search's ids), refs (their Payment Reference, or none),
//   number (the number held twice), last (the highest number given under the same prefix)
//   when (the time each of those that hold it was last changed)
// One that was changed more than two minutes before this record held the number long before: it does not move on, so it takes no place.
// Out: number (the one to take), ref (its Payment Reference: the new number where it was the old one, else as it is)
function list(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') {
    try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) {}
  }
  return s.split(',');
}
function str(v) {
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' ? '' : s;
}
var held = str(input.number), self = str(input.self), ids = list(input.ids), refs = list(input.refs), when = list(input.when);
function at(i) { var t = Date.parse(str(when[i]).replace(' ', 'T').replace(/\//g, '-')); return isNaN(t) ? 0 : t; }
var mine = 0;
for (var m = 0; m < ids.length; m++) if (str(ids[m]) === self) mine = at(m);
var parts = /^(.*?)(\d+)$/.exec(held), end = /(\d+)$/.exec(str(input.last)), own = '', place = 0, seen = {};
for (var i = 0; i < ids.length; i++) {
  var id = str(ids[i]);
  if (id === self) own = str(refs[i]);
  else if (id && !seen[id] && id < self && !(mine && at(i) && mine - at(i) > 120000)) place++;
  seen[id] = 1;
}
var number = held;
if (parts) {
  var digits = String(Math.max(Number(parts[2]), end ? Number(end[1]) : 0) + 1 + place);
  while (digits.length < parts[2].length) digits = '0' + digits;
  number = parts[1] + digits;
}
output = {number: number, ref: own === held ? number : own};
