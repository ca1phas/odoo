// How long does one cycle take?
// The minutes of one cycle of an operation, from its last work orders (optime.py, gap I47; worksheets/45-manufacturing-more.md §7).
// Odoo 20.0: mrp/models/mrp_routing.py _compute_time_cycle: the real minutes of the last work orders that are finished, divided by their cycles; a work order's cycles are its
// quantity divided by the work center's capacity, rounded up.
// In: minutes, quantity, capacity: lists of one figure a work order, the last finished first; last: how many of them count (empty or 0: 10).
// Out, as text: average (4 decimals; 0 without any), used (how many work orders counted).
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var j = JSON.parse(v); return Array.isArray(j) ? j : [j]; } catch (e) { return String(v).split(','); }
}
var m = list(input.minutes), q = list(input.quantity), c = list(input.capacity), last = Math.floor(num(input.last)) || 10, minutes = 0, cycles = 0, used = 0;
for (var i = 0; i < m.length && used < last; i++) {
  if (!(num(m[i]) > 0) || !(num(q[i]) > 0)) continue;
  minutes += num(m[i]);
  cycles += Math.ceil(num(q[i]) / (num(c[i]) || 1) - 1e-9);
  used++;
}
output = { average: String(cycles ? Math.round(minutes / cycles * 10000) / 10000 : 0), used: String(used) };

// INPUTS [{"name": "minutes", "value": "$6b2b7cefffa867db91146a00-6b29326260452c88e554ae6c$", "type": null, "nodeId": ""}, {"name": "quantity", "value": "$6b2b7cefffa867db91146a00-6b2b7cc63c113f1770616fc9$", "type": null, "nodeId": ""}, {"name": "capacity", "value": "$6b2b7cefffa867db91146a00-6b2b7cc63c113f1770616fc8$", "type": null, "nodeId": ""}, {"name": "last", "value": "$6b2b7ceeffa867db91146648-6b2b7cc73c113f1770616fd0$", "type": null, "nodeId": ""}]