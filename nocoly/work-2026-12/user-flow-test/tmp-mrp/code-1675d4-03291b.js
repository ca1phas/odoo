// What one of them was worth
// What one of the goods an order used up was worth, so that it comes back into stock at that when the order is taken apart
// (Odoo 20: the returned move takes the value of the move it returns). In: value (the movement's Value, below zero when it left
// the stock), qty (its quantity, in its own unit). Out: price, empty for goods that came in and for goods without a value.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
var worth = num(input.value), n = Math.abs(num(input.qty));
output = { price: worth < 0 && n ? String(Math.round(-worth / n * 10000 + 1e-7) / 10000) : '' };

// INPUTS [{"name": "value", "value": "$6b2a0235ffa867db911675d6-6b1792347b41a95eb721163f$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2a0235ffa867db911675d6-6ac322a60e590eb436fe2d93$", "type": null, "nodeId": ""}]