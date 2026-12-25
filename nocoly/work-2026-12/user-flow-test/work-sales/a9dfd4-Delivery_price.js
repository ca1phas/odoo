// A document's lines, from both ends. HAP hands a code step at most a hundred records of one search (more and the run
// fails), so a document's lines come from two searches: the first hundred in their order, as before (input.x), and the
// last hundred in the opposite order (input.x_2). This puts them together, each line once by its record id, in their
// order, back into input.x: the code below then reads up to two hundred lines as if one search had found them. With up to
// a hundred lines nothing is touched. (hundred.py puts this in front of a step's own code; offline cases: both_check.js.)
// BOTH.key is the input that holds the record ids, BOTH.lists every input that has a column of the lines, BOTH.count the
// input that says how many lines there are. It is looked at only when both searches came back full with no line in common,
// the one case in which lines can be missing (a count read while lines are being saved may be behind): when there are more,
// the run stops here rather than go on with some of them; with BOTH.tell it goes on and BOTH.problem says so, for a step
// that has a way of its own to report it.
var BOTH = {"key": "ids", "lists": ["qtys", "lf", "pu", "types", "weights", "volumes", "totals", "dels", "names", "invoiced", "prices", "ids"], "count": "line_count", "tell": true};
(function () {
  function cells(v) {
    if (v === undefined || v === null) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    var s = String(v).trim();
    if (!s) return [];
    if (s.charAt(0) === '[') {
      try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {}
    }
    return [s];
  }
  var FULL = 100, first = cells(input[BOTH.key]), last = cells(input[BOTH.key + '_2']), seen = {}, rest = [], i;
  for (i = 0; i < first.length; i++) if (String(first[i] || '')) seen[String(first[i])] = 1;
  for (i = last.length - 1; i >= 0; i--) {
    if (String(last[i] || '') && !seen[String(last[i])]) { seen[String(last[i])] = 1; rest.push(i); }
  }
  if (rest.length) {
    BOTH.lists.forEach(function (name) {
      var a = cells(input[name]), b = cells(input[name + '_2']), all = [], k;
      for (k = 0; k < first.length; k++) all.push(k < a.length ? a[k] : '');
      for (k = 0; k < rest.length; k++) all.push(rest[k] < b.length ? b[rest[k]] : '');
      input[name] = JSON.stringify(all);
    });
  }
  var read = first.length + rest.length, count = BOTH.count ? parseInt(String(input[BOTH.count] || ''), 10) : NaN;
  if (first.length >= FULL && rest.length >= FULL && count > read) {
    BOTH.problem = 'Only ' + read + ' of its ' + count + ' lines could be read. A document can have up to 200 lines.';
    if (!BOTH.tell) throw new Error(BOTH.problem);
  }
})();
// == the step's own script ==
// The delivery charge of an order for one delivery method, as Odoo 20.0 works it out (upstream/20.0 5bfc0abd80aa):
// delivery/models/delivery_carrier.py rate_shipment, fixed_rate_shipment, base_on_rule_rate_shipment, _match_address,
// _match_weight, _match_volume, _get_price_available, _get_price_from_picking, _apply_margins; sale_order.py
// _prepare_delivery_line_vals, _remove_delivery_line; stock_delivery stock_picking.py send_to_shipper.
// ES5 only: the workflow's JavaScript runs on Node 10. Inputs are strings; a column of a list is a JSON array with one entry
// per line of the order. A ticked box arrives as "1.0" (measured 22 Dec 2026), from one record as from a list: read it as a
// number. Inputs left out are taken as empty. Offline cases: delivery_price_check.js.
// An order in another currency (cur, its code; orate, the ringgit for one unit of it on the order's date): the method's own amounts, its
// rules' and "free above" are ringgit. The order's total goes into ringgit for them, a rule's price and the fixed margin into the
// order's currency, each to the cent (_compute_currency). What a price list gives is in the order's currency already; lrule is what the
// price list step says of its price: without a rate it gives 0, which is not free shipping.
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) {} }
  return [s];
}
function text(v) {                                             // a value as text; an option or a related record by its name
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') return text(Object.prototype.toString.call(v) === '[object Array]' ? v[0] : (v.name || v.value || ''));
  var s = String(v).trim();
  if (s.charAt(0) === '[' || s.charAt(0) === '{') { try { return text(JSON.parse(s)); } catch (e) {} }
  return s;
}
function num(v) { var n = parseFloat(text(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function on(v) { return num(v) === 1 || text(v) === 'true'; }                       // a tick box
var cur = text(input.cur).toUpperCase(), per = num(input.orate), foreign = cur && cur !== 'MYR' ? true : per > 0;
function ringgit(p) { return foreign && per ? cents(p * per) : p; }
function here(p) { return foreign && per ? cents(p / per) : p; }
function cents(v) { return (v < 0 ? -1 : 1) * Math.round((Math.abs(v) + 1e-9) * 100) / 100; }
function up(v) { return Math.ceil(v * 100 - 1e-6) / 100; }      // uom._compute_quantity rounds up to the unit's hundredth

// `line` is the delivery line the charge goes on, '-' when the order has none that is not invoiced yet (a search by it then
// finds nothing; an empty value would stop the run).
var out = {ok: '0', price: '0', carrier_price: '0', ship_cost: '0', name: '', message: '', error: '', line: '-'};
var method = text(input.mname), rules = text(input.provider) === 'Based on Rules';

// ── what is shipped: goods lines, each quantity in its product's own unit; a delivery line is no part of it ──
var units = {}, un = list(input.units), uf = list(input.factors), i;
for (i = 0; i < un.length; i++) if (text(un[i])) units[text(un[i])] = num(uf[i]);
var qtys = list(input.qtys), lf = list(input.lf), pu = list(input.pu), kinds = list(input.types), w = list(input.weights),
  v = list(input.volumes), totals = list(input.totals), dels = list(input.dels), ids = list(input.ids);
var names = list(input.names), done = list(input.invoiced), prices = list(input.prices), processed = [];
var total = 0, weight = 0, volume = 0, wv = 0, quantity = 0, allWeight = 0, allVolume = 0;
for (i = 0; i < qtys.length; i++) {
  if (on(dels[i])) {                                            // a delivery charge that is on an invoice stays as it is
    if (num(done[i])) processed.push('- ' + text(names[i]) + ': ' + plain(num(done[i])) + ' x ' + cents(num(prices[i])).toFixed(2));
    else if (out.line === '-' && text(ids[i])) out.line = text(ids[i]);
    continue;
  }
  total += num(totals[i]);
  var own = units[text(pu[i])], factor = num(lf[i]), q = num(qtys[i]);
  if (q && factor && own && Math.abs(factor - own) > 1e-9) q = up(q * factor / own);
  allWeight += num(w[i]) * q;
  allVolume += num(v[i]) * q;
  if (/^(service|combo)$/i.test(text(kinds[i])) || !text(kinds[i])) continue;      // a heading has no product type
  weight += num(w[i]) * q;
  volume += num(v[i]) * q;
  wv += num(w[i]) * num(v[i]) * q;
  quantity += q;
}

// ── may this method be used for this order? ──
function fitsAddress() {
  var countries = list(input.countries).map(text).filter(Boolean), country = text(input.country), zip = text(input.zip).toUpperCase();
  if (countries.length && countries.indexOf(country) < 0) return false;
  var states = list(input.states).map(text).filter(Boolean);
  if (states.length && states.indexOf(text(input.state)) < 0) return false;
  var prefixes = String(input.zips === undefined || input.zips === null ? '' : input.zips).split(',')
    .map(function (z) { return z.trim().toUpperCase(); }).filter(Boolean);
  if (!prefixes.length) return true;
  return !!zip && prefixes.some(function (p) {                  // each is a pattern from the start of the zip: 40 · 40150$
    try { return new RegExp('^' + p).test(zip); } catch (e) { return zip.indexOf(p) === 0; }
  });
}
function plain(n) { return String(Math.round(n * 1000) / 1000); }
var norate = foreign && !per ? cur : rules ? '' : (/no exchange rate for (\w+)/.exec(text(input.lrule)) || ['', ''])[1];
var maxW = num(input.max_weight), maxV = num(input.max_volume), worth = ringgit(total);
if (!method) out.error = 'Choose a delivery method first.';
else if (input.product !== undefined && !text(input.product)) out.error = 'The delivery method ' + method + ' has no Delivery Product. Choose one on it first.';
else if (norate) out.error = 'There is no exchange rate for ' + norate + ' yet. Enter one under Currency Rates first.';
else if (!fitsAddress()) out.error = 'Error: this delivery method is not available for this address.';
else if (num(input.must_n) > 0 && !(num(input.must_hit) > 0)) out.error = 'The delivery method ' + method + ' is only for orders with a product that has one of its Must Have Tags.';
else if (num(input.no_hit) > 0) out.error = 'The delivery method ' + method + ' does not take a product of this order: the product has one of its Excluded Tags.';
else if (maxW && allWeight > maxW + 1e-9) {
  out.error = 'This delivery method takes up to ' + plain(maxW) + ' kg; this order weighs ' + plain(allWeight) + ' kg.';
} else if (maxV && allVolume > maxV + 1e-9) {
  out.error = 'This delivery method takes up to ' + plain(maxV) + ' m³; this order has ' + plain(allVolume) + ' m³.';
}

// ── a charge that is on an invoice is not changed any more ──
if (!out.error && processed.length && out.line === '-') {
  out.error = 'You can not update the shipping costs on an order where it was already invoiced!\n\nThe following delivery lines '
    + '(product, invoiced quantity and price) have already been processed:\n\n' + processed.join('\n');
}

// ── the price ──
if (!out.error) {
  var price = null;
  if (rules) {
    var what = {'Weight': weight, 'Volume': volume, 'Weight * Volume': wv || weight * volume, 'Price': worth, 'Quantity': quantity};
    var col = {};
    ['rvar', 'rop', 'rmax', 'rbase', 'rprice', 'rfactor', 'rseq'].forEach(function (k) { col[k] = list(input[k]); });
    var order = col.rvar.map(function (x, k) { return k; });
    order.sort(function (a, b) { return num(col.rseq[a]) - num(col.rseq[b]) || num(col.rprice[a]) - num(col.rprice[b]) || a - b; });
    for (i = 0; i < order.length && price === null; i++) {
      var k = order[i], is = what[text(col.rvar[k])], max = num(col.rmax[k]), op = text(col.rop[k]);
      if (is === undefined) continue;
      if (op === '=' ? is === max : op === '<=' ? is <= max : op === '<' ? is < max : op === '>=' ? is >= max : op === '>' ? is > max : false) {
        price = num(col.rbase[k]) + num(col.rprice[k]) * (what[text(col.rfactor[k])] || 0);
      }
    }
    if (price === null) out.error = 'Not available for current order';
  } else {
    price = here(num(input.fixed));                             // by the order's price list, when it has one
    if (text(input.listed) !== '') price = num(input.listed) * (1 - num(input.discount) / 100);
  }
  if (price !== null) {
    var margin = function (p, fixed) { return rules ? p * (1 + num(input.margin) / 100) + fixed : p; }, extra = num(input.fixed_margin);
    var raw = price;                                            // a rule's: ringgit
    if (rules) price = here(price);
    if (num(input.incl) === 1) price = price * (1 + num(input.rate) / 100);         // prices on this order include tax
    price = cents(margin(price, here(extra)));
    var free = on(input.free) && worth >= num(input.amount) - 1e-9;
    out.ok = '1';
    out.price = out.carrier_price = price.toFixed(2);
    out.ship_cost = cents(margin(free ? 0 : rules ? raw : num(input.fixed), extra)).toFixed(2);     // what a validated delivery notes, in ringgit
    if (free && !rules) {
      out.price = '0';
      out.message = 'The shipping is free since the order amount exceeds ' + num(input.amount).toFixed(2) + '.';
    }
    out.name = method + (text(input.about) ? ': ' + text(input.about) : '');
    if (on(input.free) && num(out.price) === 0) out.name += ' (Free Shipping)';
    if (/^real/i.test(text(input.policy))) {                    // Real cost: 0 on the order until the delivery is done (stock_delivery sale_order.py _create_delivery_line)
      out.real = num(out.ship_cost) > 0 ? here(num(out.ship_cost)).toFixed(2) : '';
      out.name += ' (Estimated Cost: ' + (foreign ? cur : 'RM') + ' ' + num(out.price).toFixed(2) + ')';
      out.price = '0';
      out.message += (out.message ? ' ' : '') + 'The shipping price will be set once the delivery is done.';
    }
  }
}
output = out;
// == when not all its lines could be read ==
if (BOTH.problem) { output = {ok: '0', price: '0', carrier_price: '0', ship_cost: '0', name: '', message: '', error: BOTH.problem, line: '-'}; }
