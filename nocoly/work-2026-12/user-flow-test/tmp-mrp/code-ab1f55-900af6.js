// May it be replenished?
// May this product be replenished? (product.replenish)
function t(v) { return String(v === undefined || v === null ? '' : v).trim(); }
function n(v) { var x = parseFloat(t(v).replace(/,/g, '')); return isNaN(x) ? 0 : x; }
function yes(v) { v = t(v).toLowerCase(); return v === '1' || v === 'true' || v === '1.0'; }
var say = '';
if (!yes(input.storable)) say = 'Only products whose inventory is tracked can be replenished.';
else if (n(input.qty) <= 0) say = 'Enter a quantity above 0.';
else if (!t(input.wh)) say = 'Choose the warehouse.';
else if (!t(input.loc)) say = 'This warehouse has no stock location.';
output = { ok: say ? '0' : '1', say: say ? 'Not replenished. ' + say : '', qty: n(input.qty), dated: t(input.date) ? '1' : '0' };

// INPUTS [{"name": "storable", "value": "$6b2bcd9cfde3866cd8900aa7-6b10c350050e3b2a11cdfb9e$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2bcd9cfde3866cd8900aa7-6b2bcd904c38d63d3e81a092$", "type": null, "nodeId": ""}, {"name": "date", "value": "$6b2bcd9cfde3866cd8900aa7-6b2bcd92bb0a1fd6d9c47d60$", "type": null, "nodeId": ""}, {"name": "wh", "value": "$6b2bcd9cbecccd95cf888be4-rowid$", "type": null, "nodeId": ""}, {"name": "loc", "value": "$6b2bcd9cfde3866cd8900ad1-rowid$", "type": null, "nodeId": ""}]