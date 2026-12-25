// A combo on an order (salecombo.py): which products it brings, and what each costs. As Odoo 20.0 (sale/models/sale_order_line.py
// _get_combo_item_display_price, sale/models/sale_order.py _check_selected_combo_items). Offline cases: node nocoly/build/combo_items_check.js
//
// mode 'start'   In: now (any text)   Out: stamp, a mark of this run: of several saves of one line only the last goes on
// mode 'priced'  has the price list been applied to the line as it stands? In: found (the line's id, empty when another run came after), key (Priced
//                key), product, qty, factor (Unit factor), token, done (Reprice token, Priced token), template (Is Template:
//                such an order is not priced)   Out: state: 'yes', 'no' or 'other'
// mode 'keys'    In: cids (the choices' ids)   Out: k1 … k12 for a search (never empty: '-' finds nothing)
// mode 'share'   In: ptype (the product's type), product, price (the combo's, before tax), rate (ringgit for one of the order's currency; empty: ringgit),
//                pos (where the combo's line stands), per choice: cids cnames cseqs cprices; per product to choose: iids ikeys (its choice) iextras;
//                picks (the ids of those chosen)
//                Out: parts [{id, share, place}], count, missing (what to tell the person, or ''), stands ('1' when it is a combo at all)
// mode 'heading' its line on an invoice. In: product, qty, invoiced (the combo line's Quantity and Quantity Invoiced)
//                mark (how the order's section has it printed, sections_mark.js) and the option keys section, subsection, prices, lines
//                Out: label, qty, kind, choice (in a section that hides its prices or contents the combo is a subsection that hides the same, or it would end that section)
// ES5 only.
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100; }
function list(v) {
  if (Array.isArray(v)) return v;
  var s = str(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
var KEYS = 12, mode = str(input.mode), i;
if (mode === 'start') {
  output = {stamp: new Date().getTime() + '-' + Math.floor(Math.random() * 1e9)};
} else if (mode === 'priced') {
  var key = str(input.product) + '|' + num(input.qty) + '|' + num(input.factor);
  output = {state: !str(input.found) || num(input.template) ? 'other' : str(input.key) === key && str(input.token) === str(input.done) ? 'yes' : 'no'};
} else if (mode === 'heading') {
  var open = num(input.qty) - num(input.invoiced);
  if (Math.abs(open) < 0.005) open = num(input.qty);
  open = String(Math.round(Math.abs(open) * 100) / 100);
  output = {label: str(input.product).replace(/^\[[^\]]*\]\s*/, '') + ' x ' + open, qty: open, kind: str(input.section), choice: ''};
  if (/^[PH]$/.test(str(input.mark))) { output.kind = str(input.subsection); output.choice = str(input.mark) === 'P' ? str(input.prices) : str(input.lines); }
} else if (mode === 'keys') {
  var ids = list(input.cids).map(str).filter(function (x) { return x; });
  output = {};
  for (i = 0; i < KEYS; i++) output['k' + (i + 1)] = ids[i] || ids[0] || '-';
} else {
  var combo = str(input.ptype).indexOf('Combo') >= 0;
  var names = list(input.cnames), seqs = list(input.cseqs), prices = list(input.cprices);
  var choices = (combo ? list(input.cids) : []).map(function (id, n) { return {id: str(id), name: str(names[n]), seq: num(seqs[n]), base: num(prices[n]), n: n}; })
    .filter(function (c) { return c.id; }).slice(0, KEYS);
  choices.sort(function (a, b) { return a.seq - b.seq || a.n - b.n; });
  var ikeys = list(input.ikeys), extras = list(input.iextras), picks = list(input.picks).map(str), rate = num(input.rate) || 1;
  var items = list(input.iids).map(function (id, n) { return {id: str(id), choice: str(ikeys[n]), extra: num(extras[n])}; });
  var missing = [], twice = [], parts = [], total = choices.reduce(function (s, c) { return s + c.base; }, 0), price = R(num(input.price)), left = price;
  choices.forEach(function (c, n) {
    var mine = items.filter(function (x) { return x.choice === c.id; });
    var got = mine.filter(function (x) { return picks.indexOf(x.id) >= 0; });
    if (!got.length && mine.length === 1) got = mine;                                  // nothing to choose: it is taken by itself
    var share = n === choices.length - 1 ? R(left) : R(total ? price * c.base / total : price / choices.length);
    left = R(left - share);
    if (!got.length) missing.push(c.name);
    else if (got.length > 1) twice.push(c.name);
    else parts.push({id: got[0].id, share: R(share + got[0].extra / rate).toFixed(2), place: (num(input.pos) + (n + 1) / 100).toFixed(2)});
  });
  var says = [];
  if (combo && !choices.length) says.push('it has nothing to choose from');
  if (missing.length) says.push('choose one of: ' + missing.join(', '));
  if (twice.length) says.push('choose only one of: ' + twice.join(', '));
  if (says.length) parts = [];
  output = {parts: parts, count: String(parts.length), stands: combo ? '1' : '0',
            missing: says.length ? 'In the combo ' + str(input.product) + ', ' + says.join('; ') + '.' : ''};
}
