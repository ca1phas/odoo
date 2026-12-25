// The share that is taken apart
// How large a share of a bill of materials, or of a finished manufacturing order, a quantity is.
// Odoo 20: mrp_production.py _get_moves_finished_values (by-products: made ÷ the bill's quantity) and mrp_unbuild.py
// _generate_consume_moves / _generate_produce_moves (unbuilt ÷ produced, or ÷ the bill's quantity), each quantity first
// turned into the other's unit (uom _compute_quantity: × its unit's absolute quantity ÷ the other's).
// In: qty and unit (the quantity and its unit's absolute quantity), base and base_unit (what it is a share of).
// Out: share (a number as text), ok ('1' when both quantities are above zero).
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
var qty = num(input.qty) * (num(input.unit) || 1), base = num(input.base) * (num(input.base_unit) || 1);
var ok = qty > 0 && base > 0;
output = { share: ok ? String(Number((qty / base).toPrecision(15))) : '0', ok: ok ? '1' : '0' };

// INPUTS [{"name": "qty", "value": "$6b2a022dffa867db9116646d-6b29ff743c113f17705ed42b$", "type": null, "nodeId": ""}, {"name": "unit", "value": "$6b2a022ef628c04aa33c07bf-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "base", "value": "$6038a1cbf18158039fb40e68-e2f02a000000000000000001$", "type": null, "nodeId": ""}, {"name": "base_unit", "value": "$6038a1cbf18158039fb40e68-e2f02a000000000000000002$", "type": null, "nodeId": ""}]