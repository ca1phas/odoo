// The matching number of the group the new match makes or joins: the lowest number of its matches, with P in front while any
// of its items has something left (Odoo, account_partial_reconcile.py _update_matching_number).
function list(v) { if (Array.isArray(v)) return v; v = v === undefined || v === null ? '' : String(v).trim(); if (!v) return []; if (v.charAt(0) === '[') { try { return JSON.parse(v); } catch (e) {} } return [v]; }
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function label(v) { return String(v === undefined || v === null ? '' : v).replace(/\D/g, '').replace(/^0+(?=\d)/, ''); }
var all = [input.n1, input.n2, list(input.made)[0]].map(label).filter(Boolean).sort(function (x, y) { return num(x) - num(y); });
var res = {}, ids = list(input.gid), left = list(input.gres);
ids.forEach(function (x, i) { res[x] = num(left[i]); });
res[input.iid] = num(input.ileft);      // worked out before the match was recorded: the items' own figures follow a moment later
res[input.cid] = num(input.cleft);
var open = Object.keys(res).some(function (k) { return Math.abs(res[k]) > 0.004; });
output = {number: all.length ? (open ? 'P' : '') + all[0] : 'P', n1: String(input.n1 || '-'), n2: String(input.n2 || '-')};
