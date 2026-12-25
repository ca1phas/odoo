// Do the units go together?
// Whether a manufacturing order can be counted in its unit, and how many of its bill's units one of them is (mfgorders.py, Confirm; 27-manufacturing.md §9).
// Odoo 20: mrp_production.py `_get_moves_raw_values`: the order's quantity is turned into the bill's unit before it is divided by the bill's quantity.
//   Which units may be picked: `_compute_allowed_uom_ids`, the product's and its bills', all of one kind.
// Offline cases: node nocoly/build/order_units_check.js
//
// In: number, the order's; unit, bill, own: the path of the order's unit, of its bill's (empty without a bill) and of the product's own; the same with Name and
//   Size (its absolute quantity). A path is the unit's record id after those of the units it is counted in: the first one is its kind.
// Out: fit '1' or '0'; ratio, the bill's units in one unit of the order ('1' without a bill); words, why it does not fit.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function txt(v) { return String(v === undefined || v === null ? '' : v).trim(); }
function kind(path) { return txt(path).split('/')[0]; }
var mine = kind(input.unit), other = '';
if (mine && kind(input.bill) && kind(input.bill) !== mine) other = 'its bill of materials is written in ' + txt(input.billName);
else if (mine && kind(input.own) && kind(input.own) !== mine) other = 'the product is counted in ' + txt(input.ownName);
var size = num(input.unitSize) || 1, bill = kind(input.bill) ? num(input.billSize) || 1 : size;
output = { fit: other ? '0' : '1', ratio: String(Number((size / bill).toPrecision(12))),
  words: other ? txt(input.number) + ' was not confirmed: it asks for ' + txt(input.unitName) + ', and ' + other + '. Choose a unit of the same kind on the order.' : '' };

// INPUTS [{"name": "number", "value": "$6b200cd37550ca82e61f1575-6b200bba6833155b66a63a38$", "type": null, "nodeId": ""}, {"name": "unit", "value": "$6b2aa6befde3866cd85bb528-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "unitName", "value": "$6b2aa6befde3866cd85bb528-6aa8d14d4a73a3142152d3f7$", "type": null, "nodeId": ""}, {"name": "unitSize", "value": "$6b2aa6befde3866cd85bb528-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "bill", "value": "$6b2aa6c9ffa867db9179c55b-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "billName", "value": "$6b2aa6c9ffa867db9179c55b-6aa8d14d4a73a3142152d3f7$", "type": null, "nodeId": ""}, {"name": "billSize", "value": "$6b2aa6c9ffa867db9179c55b-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "own", "value": "$6b2aa6c4e4b29d3f7d99b03e-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "ownName", "value": "$6b2aa6c4e4b29d3f7d99b03e-6aa8d14d4a73a3142152d3f7$", "type": null, "nodeId": ""}]