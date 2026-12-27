// Odoo 20 account.fiscal.position.map_tax (partner.py:161-175) for an order line, run by the pricing workflow just
// before the price is worked out (fiscalpos.py ensure_swap). Odoo recomputes a line's taxes when its product changes
// or its order's fiscal position does (sale_order_line.py:706-741, sale_order.py:1350-1353); a quantity or unit edit
// keeps them, a tax typed by hand included. So the line carries the product and position its taxes were last swapped
// for (`stamp`), and they are swapped again only when that pair changes.
// The swap: every tax of the position that lists a product tax under Replaces stands in for it; a product tax no
// replacement names stays only if it belongs to no position or to this one; any other is dropped. No position: the
// product's taxes as they are. Archived taxes are left out on both sides, as Odoo's many2many reads only active ones.
// Inputs from get-multiple steps arrive as JSON arrays of strings, one per record:
//   pos_*  the position's active taxes — rowid, Replaces keys ("id,id"), Amount, Tax Computation
//   prod_* the product's Sales Taxes — rowid, # Fiscal Positions, Amount, Tax Computation, Active
//   now_*  the line's taxes now — rowid; now_rate its Tax rate
// fpid is the order's position, read in a step of its own before its taxes are (a list of none or one; an invoice gives it as it is): detection fills it
// in the seconds after an order is made, and read later than the search it said MY Domestic over the taxes of every position (SAL-B20, 24 Dec 2026).
// Out: swap 1 when the line's taxes are to be written (with `key`), ids the record ids "id,id", rate the percentage
// taxes' sum the price is worked out with, changed 1 when the taxes differ from the line's.
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var p = JSON.parse(v); return Array.isArray(p) ? p : [p]; } catch (e) { return [v]; }
}
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v)); return isNaN(n) ? 0 : n; }
function key(v) { var s = str(v); return /^-?\d+(\.0+)?$/.test(s) ? String(parseInt(s, 10)) : s; }
function yes(v) { var s = str(v).toLowerCase(); return s === '1' || s === 'true' || s === '1.0'; }

var fpid = key(list(input.fpid)[0]), stamp = str(input.stamp), want = str(input.vkey) + '|' + fpid;
var nowIds = list(input.now_ids).map(str).filter(function (x) { return x; });
var out = {swap: '0', ids: nowIds.join(','), rate: String(num(input.now_rate)), key: stamp, changed: '0'};

if (stamp !== want) {
  var posIds = list(input.pos_ids).map(str), posKeys = list(input.pos_keys).map(str);
  var posAmt = list(input.pos_amt).map(num), posKind = list(input.pos_kind).map(str);
  var prodIds = list(input.prod_ids).map(str), prodN = list(input.prod_n).map(num);
  var prodAmt = list(input.prod_amt).map(num), prodKind = list(input.prod_kind).map(str);
  var prodActive = list(input.prod_active);
  var amount = {}, kind = {};
  var map = {}, inPos = {};
  if (fpid) {
    for (var j = 0; j < posIds.length; j++) {
      if (!posIds[j]) continue;
      inPos[posIds[j]] = true;
      amount[posIds[j]] = posAmt[j]; kind[posIds[j]] = posKind[j];
      var srcs = posKeys[j] ? posKeys[j].split(',') : [];
      for (var k = 0; k < srcs.length; k++) {
        var src = str(srcs[k]);
        if (src) (map[src] = map[src] || []).push(posIds[j]);
      }
    }
  }
  var result = [];
  var add = function (id) { if (id && result.indexOf(id) < 0) result.push(id); };
  for (var i = 0; i < prodIds.length; i++) {
    var t = prodIds[i];
    if (!t || (prodActive.length && !yes(prodActive[i]))) continue;
    amount[t] = amount[t] === undefined ? prodAmt[i] : amount[t];
    kind[t] = kind[t] === undefined ? prodKind[i] : kind[t];
    if (!fpid) { add(t); continue; }
    if (map[t]) { for (var m = 0; m < map[t].length; m++) add(map[t][m]); continue; }
    if (prodN[i] === 0 || inPos[t]) add(t);
  }
  var rate = 0;
  for (var r = 0; r < result.length; r++) if (kind[result[r]] === 'Percentage') rate += amount[result[r]] || 0;
  var same = result.length === nowIds.length && result.every(function (x) { return nowIds.indexOf(x) >= 0; });
  out = {swap: '1', ids: result.join(','), rate: String(Math.round(rate * 10000) / 10000), key: want,
         changed: same ? '0' : '1'};
}

// ── typed by hand ── (as on a purchase line, purchasetaxes.py; 27 Dec 2026)
// Odoo works in the open form, so taxes typed after the product stay. Here the swap follows the save. A line that was not swapped before, or only
// while its order had no position, and whose taxes are other ones than its product's, was typed by hand: its taxes stay, and it is noted as swapped.
var all = list(input.prod_ids).map(str), act = list(input.prod_active);
var own = all.filter(function (x, i) { return x && (!act.length || yes(act[i])); }); all = all.filter(function (x) { return x; });
var alike = function (a) { return a.length === nowIds.length && a.every(function (x) { return nowIds.indexOf(x) >= 0; }); };
var first = stamp === '' || stamp === str(input.vkey) + '|';
if (out.swap === '1' && first && nowIds.length > 0 && !alike(own) && !alike(all)) out = {swap: '1', ids: nowIds.join(','), rate: String(num(input.now_rate)), key: want, changed: '0'};
output = out;
