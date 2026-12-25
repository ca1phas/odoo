// Which bill of materials?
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

// INPUTS [{"name": "mode", "value": "bill", "type": null, "nodeId": ""}, {"name": "own", "value": "$6b2b5f08becccd95cf19d7d5-rowid$", "type": null, "nodeId": ""}, {"name": "variant", "value": "$6b2b5f08fde3866cd8f299ef-rowid$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6b2b5f09becccd95cf19d95c-rowid$", "type": null, "nodeId": ""}]