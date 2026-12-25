// How much is made, and for whom?
// A reordering rule whose route manufactures: whether an order can be made, for how much, and for whom (mfgreplenish.py, gap I14; worksheets/27-manufacturing.md §13).
// Odoo 20.0: mrp/models/stock_rule.py _run_manufacture, _prepare_mo_vals; mrp/models/stock_orderpoint.py _get_replenishment_multiple_alternative.
//   What is to order (in the product's own unit) is turned into the unit of the bill of materials. Unless the rule has a Multiple, or somebody typed the
//   quantity, it is rounded up to whole units of the bill; two decimals otherwise, rounded up.
// In, all as text: qty; rules (how many stock rules fit); route, active (tick boxes of the route and the stock rule); bill, type (record ids: the bill, the operation
// type); base, size (absolute quantities of the product's unit and the bill's); own, unit (their paths); multiple, typed (numbers, empty or 0: none); name (the
// rule's); product (its title); taker (the reference of the manufacturing order that waits for it); order (that of the sales order); sale1, sale2 (record ids of the sales
// order the waiting transfer, or the waiting manufacturing order, is for); mo (the record id of that manufacturing order); asked, now (times): the order is made for what
// waits only when the rule was asked for it within the last half hour, not when somebody presses Order or in the night.
// mode 'bill': own, variant, product (record ids of the bill the rule names, the variant's first, the product's first) gives bill, 'none' without any: a search on nothing stops a run.
// Out, as text: ok; why ('-' when there is nothing to say); qty; origin; sale, mo (record ids or empty).
function txt(v) { v = v === undefined || v === null ? '' : v; if (typeof v === 'object') v = v.name || v.value || v.sid || ''; return String(v).trim(); }
function num(v) { var n = parseFloat(txt(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function ticked(v) { v = txt(v).toLowerCase(); return v === 'true' || num(v) === 1; }
function family(v) { var m = txt(v).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i); return m ? m[0].toLowerCase() : txt(v).split('/')[0]; }
function id(v) { var m = txt(v).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i); return m ? m[0] : txt(v); }
if (txt(input.mode) === 'bill') output = { bill: id(input.own) || id(input.variant) || id(input.product) || 'none' };
else {
function minutes(v) { var m = txt(v).match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) / 60000 : NaN; }
var ago = minutes(input.now) - minutes(input.asked), recent = ago >= -1 && ago <= 30;
var need = num(input.qty), base = num(input.base) || 1, size = num(input.size) || 1, product = txt(input.product) || 'this product';
var out = { ok: '0', why: '-', qty: '0', origin: txt(input.name), sale: recent ? id(input.sale1) || id(input.sale2) : '', mo: recent ? id(input.mo) : '' };
if (recent && (txt(input.taker) || txt(input.order))) out.origin += ' - ' + (txt(input.taker) || txt(input.order));
if (num(input.rules) !== 1) out.why = 'The route has no stock rule for this location, or more than one.';
else if (!ticked(input.route) || !ticked(input.active)) out.why = 'The route or its stock rule is archived.';
else if (!(need > 0)) out.why = 'There is nothing to order: To Order is 0.';
else if (!txt(input.type)) out.why = 'The stock rule that manufactures has no operation type.';
else if (!txt(input.bill)) out.why = product + ' has no bill of materials to manufacture it by. Make one, or choose another route.';
else if (family(input.own) !== family(input.unit)) out.why = 'The unit of the bill of materials cannot be compared with the unit of ' + product + '.';
else {
  var q = need * base / size, whole = !(num(input.multiple) > 0) && !(num(input.typed) > 0);
  out.qty = String(whole ? Math.ceil(q - 1e-6) : Math.ceil(q * 100 - 1e-6) / 100);
  out.ok = '1';
}
output = out;
}

// INPUTS [{"name": "mode", "value": "order", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6ac5be4aacc2cad9b036cf03-toOrder$", "type": null, "nodeId": ""}, {"name": "rules", "value": "$6ac5be515fa8a0f29674deab-number_fx_id$", "type": null, "nodeId": ""}, {"name": "route", "value": "$6ac5e708f43c1c6efbf79e1f-6ac3222f0e590eb436fe2ced$", "type": null, "nodeId": ""}, {"name": "active", "value": "$6ac5be52c95312eaa172337d-6ac3240991143e1169ecc11d$", "type": null, "nodeId": ""}, {"name": "bill", "value": "$6b2b5f0bbecccd95cf19db38-rowid$", "type": null, "nodeId": ""}, {"name": "type", "value": "$6b2b5f0cbecccd95cf19dcb6-rowid$", "type": null, "nodeId": ""}, {"name": "base", "value": "$6ac5be3ac95312eaa172306f-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "size", "value": "$6b2b5f0bfde3866cd8f29b0d-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "own", "value": "$6ac5be3ac95312eaa172306f-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "unit", "value": "$6b2b5f0bfde3866cd8f29b0d-6aa8d59cf363582dd37a5777$", "type": null, "nodeId": ""}, {"name": "multiple", "value": "$6ac5be31acc2cad9b036c967-6b2a1f4e3c113f17705ee13a$", "type": null, "nodeId": ""}, {"name": "typed", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a86$", "type": null, "nodeId": ""}, {"name": "name", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a80$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6ac5be34acc2cad9b036c9b9-6aa90cd04720c515252bf923$", "type": null, "nodeId": ""}, {"name": "taker", "value": "$6b2b5f0dbecccd95cf19debe-6b200bba6833155b66a63a38$", "type": null, "nodeId": ""}, {"name": "order", "value": "$6b2b5f10e4b29d3f7d42f2e7-6ab0a141805aef703286cf7f$", "type": null, "nodeId": ""}, {"name": "sale1", "value": "$6b2b5f10e4b29d3f7d42f2e7-rowid$", "type": null, "nodeId": ""}, {"name": "sale2", "value": "$6b2b5f0ee4b29d3f7d42f0ee-rowid$", "type": null, "nodeId": ""}, {"name": "mo", "value": "$6b2b5f0dbecccd95cf19debe-rowid$", "type": null, "nodeId": ""}, {"name": "asked", "value": "$6ac5be31acc2cad9b036c967-6b2b5d5a60452c88e556e9d6$", "type": null, "nodeId": ""}, {"name": "now", "value": "$5d39140d381d42d20db0c4da-nowTime$", "type": null, "nodeId": ""}]