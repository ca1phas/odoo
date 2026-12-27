// Odoo 20.0 sale-line pricing (upstream/20.0 24b59ae7617) for the Order Lines code block — pricelists.py step 10.
// PL = product/models/product_pricelist.py, PLI = product_pricelist_item.py, SOL = sale/models/sale_order_line.py.
// ES5 only: the workflow's JavaScript runs on Node 10. Inputs are strings; a rule column is a JSON array with one
// entry per rule, in the same order in every column. Outputs are strings.
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function list(v) {
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.eE\-]/g, '')); return isNaN(n) ? 0 : n; }
function when(v) {                                   // "2026-12-01 00:00:00" (or with / or T) -> a comparable number
  var m = text(v).replace(/\//g, '-').match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) : null;
}
// odoo/tools/float_utils.py float_round(value, precision_rounding=step): HALF-UP (away from zero) with Odoo's epsilon
function floatInvert(v) {
  var parts = v.toExponential(15).split('e');
  return parseFloat(parts[0] + 'e' + (-parseInt(parts[1], 10))) / Math.pow(parseFloat(parts[0]), 2);
}
function floatRound(value, step) {
  if (!step || value === 0) return 0;
  var n, inv = 0;
  if (step < 1) { inv = floatInvert(step); n = value * inv; } else { n = value / step; }
  var eps = Math.pow(2, Math.log(Math.abs(n)) / Math.LN2 - 50);
  var r = (n < 0 ? -1 : 1) * Math.round(Math.abs(n) + eps);
  return inv ? r / inv : r * step;
}
function floatRoundUp(value, step) {
  var inv = floatInvert(step), n = value * inv;
  var eps = Math.pow(2, Math.log(Math.abs(n)) / Math.LN2 - 50);
  var t = Math.abs(n) + (1 - eps);
  return (n < 0 ? -1 : 1) * (t < 0 ? Math.ceil(t) : Math.floor(t)) / inv;
}

// ── the line, its order and its product ──
var lineF = num(input.lf), prodF = num(input.pf);
var sameUnit = !lineF || !prodF || Math.abs(lineF - prodF) < 1e-9;
function convPrice(p) { return (!p || sameUnit) ? p : p * lineF / prodF; }            // uom._compute_price
function convQty(q) { return (!q || sameUnit) ? q : floatRoundUp(q * lineF / prodF, 0.01); } // uom._compute_quantity
var prodCat = text(input.pcat), lst = num(input.list), cost = num(input.cost);
// what the variant costs more than its product, in ringgit (gap P2, 23 Dec 2026): a Fixed Price that does not name the variant takes it on top
// (PLI:566-579); every other rule starts from the variant's own price, which holds it already. `plist`: the product's Sales Price; without it, none
var extra = text(input.plist) === '' ? 0 : lst - num(input.plist);
var pname = text(input.pname), pcode = text(input.pcode), dname = text(input.dname);
var date = when(input.date);

// ── currencies (23 Dec 2026, salescurrency.py). An empty currency is ringgit. A price list's prices are in its own currency
//    (`plcur`, the order's list; `ocur`, the list a rule is based on); a product's Sales Price and Cost are in ringgit. What comes
//    from another currency is converted at the rate of the order's date, unrounded (PLI _convert_price); a fixed price, a rounding,
//    a fee and the margins are in the list's currency as they stand. Ringgit per unit: `rcur` / `rper`, the rates up to that day,
//    the newest first; `fcur` / `fper`, the earliest ones, for a currency with none up to that day ──
function currency(v) { var c = text(v).toUpperCase(); return c === 'MYR' ? '' : c; }
var rates = {}, noRate = '', orderCur = currency(input.plcur);
[['rcur', 'rper'], ['fcur', 'fper']].forEach(function (p) {
  var codes = list(input[p[0]]), per = list(input[p[1]]);
  if (p[0] === 'fcur' && list(input.rcur).length >= 100) return;     // a search gives a hundred: an older rate may be missing
  for (var k = 0; k < codes.length; k++) {
    var c = currency(codes[k]);
    if (c && !rates[c] && num(per[k]) > 0) rates[c] = num(per[k]);
  }
});
function convert(p, from, to) {
  if (from === to || !p) return p;
  var a = from ? rates[from] : 1, b = to ? rates[to] : 1;
  if (a && b) return p * a / b;
  noRate = a ? to : from;                              // a currency without any rate: the price cannot be told
  return 0;
}

// ── the rules: the newest hundred that could fit the line, from its order's price list and those it takes prices from
//    (*The rules that could apply*; pricing_fits.js says which price lists and categories it looks in) ──
var C = {};
['pl', 'other', 'cat', 'prod', 'pref', 'variant', 'apply', 'fixed', 'disc', 'sur', 'base', 'round', 'fee', 'minm', 'maxm',
 'minq', 'start', 'end', 'no', 'label', 'ocur'].forEach(function (k) { C[k] = list(input[k]); });
var rules = [];
for (var i = 0; i < C.pl.length; i++) {
  var apply = text(C.apply[i]), other = text(C.other[i]), baseLabel = text(C.base[i]);
  var compute = apply === 'Fixed Price' ? 'fixed' : apply === 'Surcharge' ? 'markup' : 'discount';
  var base = compute === 'markup'
    ? (baseLabel === 'Cost' ? 'standard_price' : baseLabel === 'Other Pricelist' && other ? 'pricelist' : 'list_price')
    : (compute === 'discount' && other ? 'pricelist' : 'list_price');
  var pct = compute === 'markup' ? -num(C.sur[i]) : num(C.disc[i]);
  var cat = text(C.cat[i]), segs = cat ? cat.split(' / ') : [];
  rules.push({pricelist: text(C.pl[i]), basePricelist: other, baseCur: currency(C.ocur[i]), compute: compute, base: base,
    fixed: num(C.fixed[i]), discount: Math.round(pct * 100) / 100, round: num(C.round[i]), fee: num(C.fee[i]),
    minMargin: num(C.minm[i]), maxMargin: num(C.maxm[i]), minQty: num(C.minq[i]),
    start: when(C.start[i]), end: when(C.end[i]), seq: num(C.no[i]), label: text(C.label[i]),
    categ: cat, depth: segs.length,
    tmpl: text(C.prod[i]) !== '', variant: text(C.variant[i]) !== '',
    // a rule's product is the line's when name and Internal Reference agree, its variant by name
    fits: (text(C.prod[i]) === '' || (text(C.prod[i]) === pname && text(C.pref[i]) === pcode))
      && (text(C.variant[i]) === '' || text(C.variant[i]) === dname)});
}
function applied(r) { return r.categ ? 2 : r.tmpl ? (r.variant ? 0 : 1) : (r.variant ? 0 : 3); }  // PLI:197-205
function cmp(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
// ORDER BY applied_on, min_quantity desc, categ_id desc, id desc. Odoo 20 orders categories by their path
// (product_category.py:15 _order 'parent_path', since Nov 2026; test_pricelist_child_category_rule_priority). The
// categories that hold one product are a chain of parents, so descending is the deepest first, whatever their names.
function order(a, b) {
  var d = applied(a) - applied(b); if (d) return d;
  d = (b.minQty || 0) - (a.minQty || 0); if (d) return d;
  d = b.depth - a.depth; if (d) return d;                                  // the more specific category first
  return b.seq - a.seq;                                                    // newest rule first
}
function inCategory(r) { return !r.categ || prodCat === r.categ || prodCat.indexOf(r.categ + ' / ') === 0; }
function findRule(pl, qty) {                                               // PL:284-351, PLI:488-544: first match
  var c = rules.filter(function (r) {
    return r.pricelist === pl && r.fits && inCategory(r) && (r.start === null || date === null || r.start <= date)
      && (r.end === null || date === null || r.end >= date);
  }).sort(order);
  var q = convQty(qty);
  for (var k = 0; k < c.length; k++) { if (c[k].minQty && q < c[k].minQty) continue; return c[k]; }
  return null;
}
var depthError = '';
function basePrice(rule, qty, depth, cur) {                                // PLI:595-637; `cur`: the currency it is wanted in
  var b = rule ? rule.base : 'list_price';
  if (b === 'pricelist' && rule.basePricelist) {
    return convert(plPrice(rule.basePricelist, qty, depth + 1, rule.baseCur).price, rule.baseCur, cur);
  }
  return convert(convPrice(b === 'standard_price' ? cost : lst), '', cur);
}
function rulePrice(rule, qty, depth, cur) {                                // PLI:546-593
  if (rule && rule.compute === 'fixed') return convPrice(rule.fixed) + (rule.variant ? 0 : convert(convPrice(extra), '', cur));
  var b = basePrice(rule, qty, depth, cur);
  if (!rule) return b;
  var p = b - b * (rule.discount / 100);
  if (rule.round) p = floatRound(p, rule.round);
  if (rule.fee) p += convPrice(rule.fee);
  if (rule.minMargin) p = Math.max(p, b + convPrice(rule.minMargin));
  if (rule.maxMargin) p = Math.min(p, b + convPrice(rule.maxMargin));
  return p;
}
function plPrice(pl, qty, depth, cur) {                                    // the price of list `pl`, in its currency `cur`
  if (depth > 10) { depthError = 'Recursive pricelist rules detected'; return {rule: null, price: convert(convPrice(lst), '', cur)}; }
  var rule = pl ? findRule(pl, qty) : null;
  return {rule: rule, price: rulePrice(rule, qty, depth, cur)};
}
function isPlain(r) { return !!r && r.compute === 'discount' && r.discount > 0 && !(r.round || r.fee || r.minMargin || r.maxMargin); }
function beforeDiscount(rule, qty) {                                       // PLI:639-662
  var item = rule, hops = 0;
  while (item.base === 'pricelist' && hops++ < 10) {
    var sub = findRule(item.basePricelist, qty);
    if (isPlain(sub)) item = sub; else break;
  }
  return basePrice(item, qty, 0, orderCur);
}
function describe(r) {
  if (!r) return '';
  var what = r.compute === 'fixed' ? 'Fixed Price ' + (orderCur ? orderCur + ' ' : '') + r.fixed.toFixed(2)
    : (Math.abs(r.discount) + ' % ' + (r.compute === 'markup' ? 'surcharge' : 'discount') + ' on '
       + (r.base === 'pricelist' ? 'another pricelist' : r.base === 'standard_price' ? 'product cost' : 'sales price'));
  return what + ' · ' + (r.label || 'All Products');
}

// ── the decision ──
var out = {skip: '0', price: '', discount: '', computed: '', rule: '', token: text(input.token), key: '', combo: '', list: text(input.plkey) || 'none'};
var kind = text(input.dtype);
// What the line was last priced for: its product, quantity and unit. A form save can send a line's Quantity with an
// edit of another column; with nothing of the three changed and no re-price asked for, Odoo computes nothing.
out.key = text(input.dname) + '|' + num(input.qty) + '|' + num(input.lf);
// A combo (salecombo.py, 23 Dec 2026; SOL:_get_combo_item_display_price): its own line is 0.00, and what it would cost by the price list goes out as `combo`;
// each product chosen in it has a line of its own (`place` above 0), whose price is its `share`, which that workflow worked out from it, tax not in it.
var combo = text(input.ptype).indexOf('Combo') >= 0, part = num(input.place) > 0;
if (part) out.key += '|' + num(input.share);
var forced = out.token !== '' && out.token !== text(input.priced);
// A person who chooses another price list asks for new prices, for typed ones too (Odoo's Update Prices). The first price list of a new order is no such
// choice: the app gives it some seconds after saving when the customer has none of their own, and a typed price or discount stays (27 Dec 2026). `list_last`:
// the list the line was last priced with, by its number, 'none' without one; empty on a line priced before that day.
var listLast = text(input.list_last), given = forced && (text(input.pkey) === '' || listLast === 'none' || (listLast !== '' && listLast === out.list));
// Apply Discount's lines carry the product named "Discount"; the line's own flag says the same but is a formula the
// run may read before it is worked out, so the variant's name is checked too. A template is recognised by its box or,
// on the save that creates it (the box is ticked by a workflow afterwards), by the Create choice.
var discountLine = num(input.dline) === 1 || dname === 'Discount';
var template = num(input.template) === 1 || text(input.mode) === 'Create Template';
// An invoiced line keeps its price (SOL:776) but its discount still follows the rule (SOL:1005 has no such guard).
var invoiced = num(input.invoiced) > 0;
// A swap of the line's taxes by its order's fiscal position re-prices it too (Odoo 20 _recompute_taxes with
// recompute_unit_price_on_tax_change), though its product, quantity and unit are what they were (fiscalpos.py).
var retaxed = text(input.retax) === '1';
// A delivery charge is priced by its delivery method, never by the price list or the product (Odoo 20 delivery,
// _get_update_prices_lines and _compute_pricelist_item_id leave such lines out). Its taxes are still the swap's.
var deliveryLine = num(input.delivery) === 1;
if ((kind && kind !== 'Product') || discountLine || deliveryLine || template
    || (!forced && !retaxed && text(input.pkey) !== '' && text(input.pkey) === out.key)) {
  out.skip = '1';                                    // a section or note, a discount or delivery line, a template, unchanged
} else if (part) {
  var share = num(input.share) * (num(input.incl) === 1 ? 1 + num(input.rate) / 100 : 1);
  out.price = (invoiced ? num(input.price) : share).toFixed(6);
  out.computed = out.price;
  out.discount = num(input.disc_now).toFixed(2);
  out.rule = 'Part of a combo';
} else {
  var qty = num(input.qty) || 1, pl = text(input.plkey);
  var res = plPrice(pl, qty, 0, orderCur), rule = res.rule, unit = res.price, discount = 0;
  // A looping pricelist: Odoo refuses the loop when it is saved, so it never prices one. Here the loop can exist for
  // a moment (the chain check flags it after the save), and a line on it takes the Sales Price with no discount,
  // visibly, rather than keeping whatever it had (owner, 2 Oct 2026).
  if (depthError) { rule = null; unit = convert(convPrice(lst), '', orderCur); }
  if (pl && isPlain(rule) && !depthError) {                         // SOL:863-880, 1004-1035: show the discount
    var b = beforeDiscount(rule, qty);
    unit = Math.max(b, res.price);
    if (b !== 0) { var d = (b - res.price) / b * 100; if ((d > 0 && b > 0) || (d < 0 && b < 0)) discount = d; }
  }
  if (combo) out.combo = unit.toFixed(2);
  if (num(input.incl) === 1) unit = unit * (1 + num(input.rate) / 100);   // a Tax Included order (taxmode.py §3)
  var price = num(input.price), computedText = text(input.computed), computed = num(input.computed);
  var force = forced && !given;
  var same = function (a, b) { return Math.abs(a - b) < 0.005; };
  // A price of 0.00 is a typed price (27 Dec 2026): a line that is to be priced comes with an empty one. It is noted with a computed price of -1, as a line under warranty is
  var fresh = !invoiced && (force || text(input.price) === ''
    || (computedText !== '' && same(price, computed)) || same(price, lst));  // SOL:760-797 technical_price_unit
  out.price = (combo ? 0 : fresh ? unit : price).toFixed(6);
  out.computed = combo ? out.price : fresh ? unit.toFixed(6) : (computedText !== '' ? computed.toFixed(6) : price === 0 ? '-1' : '');
  // A discount typed on a new line is kept, as a typed price is: when the line is priced for the first time, and when its order gets its first
  // price list only after that (a new order without one takes its customer's a few seconds later). The price list fills the discount again
  // when the product, unit or quantity changes, or when another price list is chosen (25 Dec 2026).
  // On a line priced before, a discount changed in the same save as the product, unit or quantity is kept too: it is not the one the line had
  // (`disc_last`, noted here and by *Order Lines: a discount typed alone is noted*). Lines from before that note: kept when no rule gave it.
  var discNow = num(input.disc_now), discLast = text(input.disc_last), noRule = text(input.rule_now) === '';
  var typed = text(input.pkey) === '' ? discNow !== 0
    : given && listLast === 'none' ? discNow !== 0
    : given && text(input.pkey) === out.key ? true
    : force ? discNow !== 0 && text(input.priced) === '' && noRule
    : discLast === '' ? discNow !== 0 && noRule
    : !same(discNow, num(discLast));
  out.discount = (pl && !typed ? Math.round(discount * 100) / 100 : num(input.disc_now)).toFixed(2);  // no pricelist: kept
  out.rule = depthError ? 'Recursive pricelist rules detected: the sales price is used' : describe(rule);
  if (C.pl.length >= 100) out.rule += ' (only the newest 100 rules were read)';   // a code block takes at most 100
  if (noRate) out.rule += ' (no exchange rate for ' + noRate + ': enter one under Currency Rates)';
  if (text(input.more)) out.rule += ' (' + text(input.more) + ')';                // what pricing_fits.js had to leave out
}
output = out;
