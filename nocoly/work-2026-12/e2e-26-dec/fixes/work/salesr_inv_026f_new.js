// Odoo 20 account.move.line._compute_price_unit (account_move_line.py:1271-1290) → product._get_tax_included_unit_price
// (account/models/product.py:356-418), for an invoice line, run at the end of automation B (invprice.py). A customer
// document takes the product's Sales Price, a vendor one its Cost, a journal entry keeps the amount typed; the price is
// converted to the line's unit (uom._compute_price) and, on a Tax Included invoice, carries the line's taxes — the
// taxes after the invoice's fiscal position swapped them, so a position changes the price with its taxes (Odoo's
// document tax mode and _adapt_price_unit_to_another_taxes).
// When: Odoo works the price out when the product or unit changes, overwriting the line's. Here that is
//   event 'new'    — a line just saved: its price is worked out only if it is still 0 or the form's default (the
//                    product's Sales Price); a price typed before saving is kept, and so is any price, 0 too, of a line
//                    made from an order (`order`) or copied from another line (its Price key says what that one was
//                    worked out for): 100.00 dollars from an order is not the product's 100.00 ringgit (23 Dec 2026);
//   event 'change' — its product, unit or (Update Taxes and Accounts) its position changed: a new product or unit
//                    (the stamp says which the price was worked out for) works it out again; the same product keeps
//                    its price, except a price of 0 (worked out, account_move.py:6607-6609) and a Tax Included price
//                    whose taxes changed (carried over to the new taxes, account_move.py:6610-6624).
// The Label too (account_move_line.py:653-697 _compute_name): the product's sales description on a customer document,
// its purchase description on a vendor one (23 Dec 2026), and the product's name where a vendor's product has none; set when
// the line is new and its label is empty, still the form's default or the name another workflow gives a line without a label,
// and again when the product changes; a label typed by hand is kept, and so is that of a line made from an order or copied.
// Inputs: event, kind (the invoice's Type), incl (1 on a Tax Included invoice), price (the line's Unit Price), stamp
// (its Price key, "variant|unit conversion|rate", or `form` on a line typed in the form), order (the order line it bills), variant, list, cost (the variant's Sales Price and Cost), pf (the
// product's unit factor), lf (the line's Unit factor, empty with no unit), tax_amt, tax_kind, tax_active (its taxes),
// label (its Label), desc (the product's Sales Description), pdesc (its Purchase Description), name (the variant's name).
// cur, rbefore, rfirst (the document's currency, nothing in ringgit; the ringgit per unit of its last rate up to the
// Accounting Date and of its earliest one): the product's price is in ringgit and is converted at that rate, unrounded, before
// the taxes and the cent (`product_currency._convert(…, round=False)`). A currency with no rate at all converts at 1, as Odoo.
// Out: price, changed (1 when the price differs from the line's), key (the new stamp), label.
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var p = JSON.parse(v); return Array.isArray(p) ? p : [p]; } catch (e) { return [v]; }
}
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v)); return isNaN(n) ? 0 : n; }
function key(v) { var s = str(v); return /^-?\d+(\.0+)?$/.test(s) ? String(parseInt(s, 10)) : s; }
function yes(v) { var s = str(v).toLowerCase(); return s === '1' || s === 'true' || s === '1.0'; }
function text(v) {                                   // a dropdown read through a lookup may arrive as JSON
  var s = str(v);
  if (s.charAt(0) === '[' || s.charAt(0) === '{') {
    try { var p = JSON.parse(s); p = Array.isArray(p) ? p[0] : p; return str(p && typeof p === 'object' ? p.value : p); }
    catch (e) { return s; }
  }
  return s;
}
function r2(x) { return Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * 100) / 100; }

var event = str(input.event), kind = text(input.kind);
var sale = /^(Customer Invoice|Customer Credit Note|Sales Receipt)$/.test(kind);
var purchase = /^(Vendor Bill|Vendor Credit Note|Purchase Receipt)$/.test(kind);
var incl = yes(input.incl), price = r2(num(input.price)), listPrice = r2(num(input.list)), cost = num(input.cost);
var variant = key(input.variant);
var rate1 = str(input.cur) && str(input.cur) !== 'MYR' ? num(input.rbefore) || num(input.rfirst) || 1 : 1;
var lf = num(input.lf) || 1, pf = num(input.pf) || 1;
// the line's unit by its conversion from the product's: '' when there is none to make (no unit, or the product's own)
var unit = (str(input.lf) === '' || lf === pf) ? '' : String(Math.round(lf / pf * 1e6) / 1e6);
var amt = list(input.tax_amt).map(num), kinds = list(input.tax_kind).map(text), active = list(input.tax_active);
var rate = 0;
for (var i = 0; i < amt.length; i++) {
  if (kinds[i] === 'Percentage' && (!active.length || yes(active[i]))) rate += amt[i];
}
rate = Math.round(rate * 10000) / 10000;
var stamp = str(input.stamp).split('|');
var stampRate = stamp.length > 2 ? num(stamp[2]) : rate;

var labelRaw = input.label === undefined || input.label === null ? '' : String(input.label);
var label = labelRaw.trim(), desc = str(input.desc), pdesc = str(input.pdesc), name = str(input.name);
var outLabel = labelRaw;
var out = price;
if (sale || purchase) {
  var base = sale ? listPrice : cost;
  if (unit) base = base * lf / pf;                                    // uom._compute_price
  base = base / rate1;
  var target = r2(incl ? base * (1 + rate / 100) : base);
  var sameVariant = stamp[0] !== '' && stamp[0] === variant;
  var sameProduct = sameVariant && (stamp[1] || '') === unit;
  var wantLabel = (sale ? desc : pdesc) || name;                        // never empty: a write of nothing once took a name given in the meantime
  var made = str(input.order) !== '' || (stamp[0] !== '' && stamp[0] !== 'form');
  if (event === 'new') {                                             // empty, the form's default, or the name it was given meanwhile
    if (!label || (sale ? label === desc : !made && (label === desc || label === name))) outLabel = wantLabel;
  } else if (!sameVariant) {
    outLabel = wantLabel;                                             // a new product
  }
  if (event === 'new') {
    var typed = stamp[0] === 'form', kept = str(input.order) !== '' || (stamp[0] !== '' && !typed);
    var foreign = str(input.cur) !== '' && str(input.cur) !== 'MYR';
    // 0.00 on a line of the form is typed, when the product has a Sales Price: the form would have filled that in (27 Dec 2026)
    var free = typed && !price && str(input.price) !== '' && listPrice !== 0;
    if (!kept && !free && (!price || (price === listPrice && (typed || !foreign)))) out = target;       // untouched: 0, or the form's Sales Price
  } else if (!sameProduct) {
    out = target;                                                     // a new product or unit
  } else if (!price) {
    out = target;                                                     // Update Taxes and Accounts on a price of 0
  } else if (incl && stampRate !== rate) {
    out = r2(price / (1 + stampRate / 100) * (1 + rate / 100));       // its included taxes changed
  }
}
output = {price: String(out), changed: out !== price ? '1' : '0', key: variant + '|' + unit + '|' + rate,
          label: outLabel};
