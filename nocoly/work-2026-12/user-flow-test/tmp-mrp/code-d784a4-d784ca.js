// Expected minutes
// A work order's expected minutes, with the work center's capacity: the step "Expected minutes" of "Manufacturing Orders Sub - An
// operation becomes a work order" (45-manufacturing-more.md, section 5).
// Odoo 20: mrp_workorder.py _get_duration_expected (:899-919) and mrp_workcenter.py _get_capacity (:437-447):
//   setup + cleanup + ⌈quantity ÷ capacity⌉ × the operation's minutes × 100 ÷ time efficiency,
// the capacity being the work center's first line that fits: this product in its own unit; all products in the order's unit; all
// products in the product's unit; this product in the order's unit. Without one, or with a capacity of 0, the bill's quantity (as
// it stands: Odoo does not turn it into the order's unit). A line gives its own setup and cleanup time.
// In: qty, unit (record id), unit_factor (its absolute quantity); product, product_unit (record ids); bill_qty; cycle, eff, setup,
// cleanup (the operation's and the work center's); lines: a list, for each capacity its hidden Key, the parts joined by "|":
// product (record id, empty for all products) | unit (its path of record ids, the last one its own) | the unit's absolute quantity
// | capacity | setup | cleanup. One text a line, so an empty part keeps its place. Out, as text: minutes, capacity, cycles.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var j = JSON.parse(v); return Array.isArray(j) ? j : [v]; } catch (e) { return [v]; }
}
function id(v) { var m = String(v === undefined || v === null ? '' : v).match(/[0-9a-f]{8}-[0-9a-f-]{27}/ig); return m ? m[m.length - 1].toLowerCase() : ''; }
var L = list(input.lines).map(function (t) { return String(t).split('|'); }).filter(function (l) { return l.length === 6; }),
    product = id(input.product), unit = id(input.unit), own = id(input.product_unit);
var uf = num(input.unit_factor) || 1, best = null, rank = 9;
L.forEach(function (l) {
  var p = id(l[0]), u = id(l[1]);
  if ((p && p !== product) || !u || (u !== unit && u !== own)) return;
  var r = p ? (u === own ? 0 : 3) : (u === unit ? 1 : 2);
  if (r < rank) { rank = r; best = l; }
});
var capacity = num(input.bill_qty) || 1, setup = num(input.setup), cleanup = num(input.cleanup);
if (best) {
  if (num(best[3]) > 0) capacity = num(best[3]) * (num(best[2]) || 1) / uf;
  setup = num(best[4]); cleanup = num(best[5]);
}
var cycles = Math.ceil(num(input.qty) / capacity - 1e-9), eff = num(input.eff) || 100;
output = { minutes: String(Math.round((setup + cleanup + cycles * num(input.cycle) * 100 / eff) * 100) / 100), capacity: String(capacity), cycles: String(cycles) };

// INPUTS [{"name": "setup", "value": "$6b2932c8e4b29d3f7dd784c9-6b200b63e65be97d24838554$", "type": null, "nodeId": ""}, {"name": "cleanup", "value": "$6b2932c8e4b29d3f7dd784c9-6b200b63e65be97d24838555$", "type": null, "nodeId": ""}, {"name": "cycle", "value": "$6b2932c8e4b29d3f7dd784b1-6b2b7cc83c113f1770616fe0$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2932c8e4b29d3f7dd784c8-6b200bba6833155b66a63a3e$", "type": null, "nodeId": ""}, {"name": "eff", "value": "$6b2932c8e4b29d3f7dd784c9-6b200b63e65be97d24838552$", "type": null, "nodeId": ""}, {"name": "bill_qty", "value": "$6b2a2f65ffa867db91380e89-6b200b777b41a95eb722be22$", "type": null, "nodeId": ""}, {"name": "unit", "value": "$6b2a2f88ffa867db91381248-rowid$", "type": null, "nodeId": ""}, {"name": "unit_factor", "value": "$6b2a2f88ffa867db91381248-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6b2a2f89becccd95cf2ef6b3-rowid$", "type": null, "nodeId": ""}, {"name": "product_unit", "value": "$6b2a2f91fde3866cd80bfd96-rowid$", "type": null, "nodeId": ""}, {"name": "lines", "value": "$6b2a2f93fde3866cd80bfe5c-6b2a2f48bb0a1fd6d9c17457$", "type": null, "nodeId": ""}]