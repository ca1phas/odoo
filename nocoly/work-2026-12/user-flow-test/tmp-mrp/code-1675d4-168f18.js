// Its part of the quantity
// One line's part of the share worked out by mfg_share.js: its quantity × the share, at the four decimals a stock move keeps.
// In: qty (the line's quantity), share; id and except (record ids): a line of the product `except` is left out, as the product
// itself has a move of its own. Out: demand (a number as text), any ('1' when there is something to move).
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
var d = Math.round((num(input.qty) * num(input.share) + 1e-9) * 10000) / 10000;
var own = String(input.except || '') !== '' && String(input.except) === String(input.id || '');
output = { demand: String(d), any: d > 0 && !own ? '1' : '0' };

// INPUTS [{"name": "qty", "value": "$6b2a0235ffa867db911675d6-6ac322a60e590eb436fe2d93$", "type": null, "nodeId": ""}, {"name": "share", "value": "$6038a1cbf18158039fb40e68-e2f01a000000000000000002$", "type": null, "nodeId": ""}, {"name": "id", "value": "$6b2a0236f628c04aa33c16e2-rowid$", "type": null, "nodeId": ""}, {"name": "except", "value": "$6038a1cbf18158039fb40e68-e2f01a000000000000000003$", "type": null, "nodeId": ""}]