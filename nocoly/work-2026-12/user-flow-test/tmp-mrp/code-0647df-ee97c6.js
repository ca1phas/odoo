// What it cost
// What goods cost to make, as Odoo 20.0 works it out (mrp_account/models/stock_move.py _get_value_from_production,
// mrp_production.py _cal_price and _post_labour, mrp/models/mrp_workorder.py _cal_cost, mrp_production.py _post_inventory).
// For makecost.py; offline cases, worked out beside it as Odoo's own code does: node nocoly/build/makecost_check.js
//
// mode 'cost'    what one movement of goods made by an order is worth: the order's product, or a by-product.
//                In: order (its reference), method options (the costing method of these goods; JSON {an option's key, or its label:
//                what it means}), me product qty value (the movement: its id, its goods, how many in their own unit, what they are
//                worth now), main made (the order's product, and how many of it the order made, in its own unit), used (what the
//                components that left the stock are worth together, signed), and per component that left without a value: oids ocodes
//                (its product) oqtys ofactors (its unit); those products: vids vcosts vfactors vkeeps (kept in stock?); per work
//                order: wids wstates wreals wexpecteds wqtys wrates wmodes; making (how many the order made, in its own unit);
//                extra (the bill's extra cost for each unit made), per by-product of the bill: bids bproducts bqtys bshares;
//                landed (the landed costs that are in its value), last ('1': work it out whatever is missing)
//                Out: go ('1': the value changes), extra (by how much), value, total (the whole order), note (how the value came
//                about, for *Value Description*; empty while components still wait for their value: it is worked out again later),
//                work ('1': the order's own goods, and work that cost something), label (the name of the entry for the work)
// mode 'labour'  the journal entry for the work, for goods booked at once and made at a location with an account of its own.
//                In: order date, valuation options (the goods' category), location (the account of the production location),
//                expense expense2 (the account of the goods, else of their category, for a work center without one), found (how many
//                such entries there are), and
//                the work orders with waccounts, making
//                Out: go, label, items (the entry's lines), count
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100; }
function money(x) { var r = R(x); return (r === 0 ? 0 : r).toFixed(2); }
function yes(v) { return ['1', '1.0', 'true'].indexOf(str(v).toLowerCase()) >= 0; }
function list(v) {
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = str(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
// The figures of a search read from both ends (the first hundred, and the last hundred in the opposite order): each record once
function table(key, columns) {
  var out = [], seen = {}, i;
  ['', '_2'].forEach(function (end) {
    var ids = list(input[key + end]);
    for (i = 0; i < ids.length; i++) {
      var r = {id: str(ids[i])};
      if (!r.id || seen[r.id]) continue;
      seen[r.id] = 1;
      columns.forEach(function (c) { r[c] = list(input[c + end])[i]; });
      out.push(r);
    }
  });
  return out;
}
function uuid(v) { var m = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.exec(str(v)); return m ? m[0] : ''; }
function rm(x) { return 'RM ' + R(x).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function plain(x) { return String(Math.round(x * 10000) / 10000); }
function meaning(v) {
  var known = {}, s = str(v);
  try { known = JSON.parse(str(input.options) || '{}'); } catch (e) {}
  if (s.charAt(0) === '[') { var l = list(s); s = str(l[0] && l[0].value !== undefined ? l[0].value : l[0]); }
  return String(known[s] || s).toLowerCase();
}
// What each work order costs. One nobody clocked counts the minutes it was expected to take, for what was made of it; so does
// one whose operation goes by the expected time. A cancelled one costs nothing.
function work() {
  var making = num(input.making);
  return table('wids', ['wstates', 'wreals', 'wexpecteds', 'wqtys', 'wrates', 'wmodes', 'waccounts']).map(function (w) {
    var real = num(w.wreals), expected = num(w.wexpecteds) * (making > 0 && num(w.wqtys) > 0 ? making / num(w.wqtys) : 1);
    if (meaning(w.wstates) === 'cancelled') return {cost: 0, account: ''};
    var minutes = meaning(w.wmodes) === 'expected' && expected ? expected : real > 0 ? real : expected;
    return {cost: minutes / 60 * num(w.wrates), account: uuid(w.waccounts)};
  });
}
var mode = str(input.mode);

if (mode === 'cost') {
  var mine = uuid(input.product), isMain = mine === uuid(input.main), qty = Math.abs(num(input.qty)), now = num(input.value), made = Math.abs(num(input.made)) || (isMain ? qty : 0);
  var goods = {}, late = false, used = Math.abs(num(input.used));
  table('vids', ['vcosts', 'vfactors', 'vkeeps']).forEach(function (v) { goods[uuid(v.id)] = v; });
  table('oids', ['ocodes', 'oqtys', 'ofactors']).forEach(function (o) {
    var v = goods[uuid(o.ocodes)];
    if (!v) return;
    if (yes(v.vkeeps)) late = true;                      // kept in stock, so its value is still to come
    used += Math.abs(num(o.oqtys)) * (num(o.ofactors) || 1) / (num(v.vfactors) || 1) * num(v.vcosts);
  });
  var time = work().reduce(function (s, w) { return s + w.cost; }, 0), extra = num(input.extra) * made, total = used + time + extra;
  var shares = 0, own = 0, lines = 0;
  table('bids', ['bproducts', 'bqtys', 'bshares']).forEach(function (b) {
    if (!(num(b.bqtys) > 0)) return;
    shares += num(b.bshares);
    if (uuid(b.bproducts) === mine) { own += num(b.bshares); lines += 1; }
  });
  var part = isMain ? Math.max(0, Math.round((1 - shares / 100) * 10000 + 1e-7) / 10000) : lines ? own / lines / 100 : 0;
  var landed = num(input.landed), value = (isMain ? (made ? total * part * qty / made : 0) : total * part) + landed;
  var costing = meaning(input.method), real = costing === 'average' || costing === 'fifo', wait = late && !yes(input.last);
  var pieces = [];
  if (R(used)) pieces.push('components ' + rm(used));
  if (R(time)) pieces.push('work ' + rm(time));
  if (R(extra)) pieces.push('extra cost ' + rm(extra));
  var note = !total ? str(input.order) + ' used nothing that has a cost.'
    : isMain ? str(input.order) + ' cost ' + rm(total) + ' for ' + plain(made) + ' made: ' + pieces.join(', ') + '.' + (shares ? ' By-products take ' + plain(shares) + ' % of it.' : '')
    : (part ? plain(part * 100) + ' % of the ' + rm(total) + ' that ' : 'A by-product without a share in the ' + rm(total) + ' that ') + str(input.order) + ' cost.';
  if (R(landed)) note += ' Landed costs add ' + rm(landed) + '.';
  output = {go: real && !wait && Math.abs(R(value) - R(now)) >= 0.005 ? '1' : '', extra: money(R(value) - R(now)), value: money(value), total: money(total),
            note: wait ? '' : (real ? '' : 'Valued at the cost of the product. ') + note, work: isMain && !wait && R(time) ? '1' : '',
            label: str(input.order) + ' - Labour'};
} else if (mode === 'labour') {
  var place = uuid(input.location), usual = uuid(input.expense) || uuid(input.expense2), sums = {}, order = [], whole = 0, missing = false, label = str(input.order) + ' - Labour';
  if (meaning(input.valuation).indexOf('perpetual') >= 0 && place && !num(input.found)) work().forEach(function (w) {
    var c = R(w.cost), a = w.account || usual;
    if (!c) return;
    if (!a) { missing = true; return; }
    if (sums[a] === undefined) { sums[a] = 0; order.push(a); }
    sums[a] -= c; whole += c;
  });
  if (missing) { sums = {}; order = []; whole = 0; }
  if (R(whole)) { if (sums[place] === undefined) { sums[place] = 0; order.push(place); } sums[place] += whole; }
  var day = str(input.date).slice(0, 10), items = [];
  order.forEach(function (a) {
    var x = R(sums[a]);
    if (x) items.push({name: label, date: day, partner: '', account: a, debit: money(x > 0 ? x : 0), credit: money(x < 0 ? -x : 0), due: day, kind: 'Product', tax: '', taxes: '', grids: '',
                       seq: String((items.length + 1) * 10), amtc: '', cur: '', base: ''});
  });
  output = {go: items.length ? '1' : '', label: label, items: items, count: String(items.length)};
}

// INPUTS [{"name": "mode", "value": "cost", "type": null, "nodeId": ""}, {"name": "order", "value": "$6b2b3e37becccd95cf068a6a-6b200bba6833155b66a63a38$", "type": null, "nodeId": ""}, {"name": "method", "value": "$6b2b3e34e4b29d3f7d1fdb9b-6b2bc0cbee32e0febcf2ca44$", "type": null, "nodeId": ""}, {"name": "options", "value": "{\"Average Cost (AVCO)\": \"average\", \"16673f3c-6d7f-5c77-b010-00df79ca4b95\": \"average\", \"First In First Out (FIFO)\": \"fifo\", \"b27200c9-fa4f-5885-8044-01d2d1e1d615\": \"fifo\", \"Standard Price\": \"standard\", \"1f5a42bd-d311-5890-8f9a-27eabaade2e2\": \"standard\", \"Cancelled\": \"cancelled\", \"1b00df81-b4ae-459e-b46f-8d8ed8d19181\": \"cancelled\", \"Theoretical time\": \"expected\", \"83909561-b4fe-512a-b03f-f7e78467b2f5\": \"expected\"}", "type": null, "nodeId": ""}, {"name": "me", "value": "$6b2b3e2de4b29d3f7d1fa9ca-rowid$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6b2b3e33e4b29d3f7d1fd781-rowid$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2b3e2de4b29d3f7d1fa9ca-6b1792347b41a95eb7211642$", "type": null, "nodeId": ""}, {"name": "value", "value": "$6b2b3e2de4b29d3f7d1fa9ca-6b1792347b41a95eb721163f$", "type": null, "nodeId": ""}, {"name": "main", "value": "$6b2b3e38becccd95cf06988e-rowid$", "type": null, "nodeId": ""}, {"name": "made", "value": "$6b2b3e3dffa867db91ee8762-number_fx_id$", "type": null, "nodeId": ""}, {"name": "used", "value": "$6b2b3e3be4b29d3f7d1fecec-number_fx_id$", "type": null, "nodeId": ""}, {"name": "oids", "value": "$6b2b3e3ffde3866cd8da61d4-rowid$", "type": null, "nodeId": ""}, {"name": "ocodes", "value": "$6b2b3e3ffde3866cd8da61d4-6b2a81b34c38d63d3e7f4136$", "type": null, "nodeId": ""}, {"name": "oqtys", "value": "$6b2b3e3ffde3866cd8da61d4-6ac322a60e590eb436fe2d93$", "type": null, "nodeId": ""}, {"name": "ofactors", "value": "$6b2b3e3ffde3866cd8da61d4-6b2a0c393c113f17705ed6fe$", "type": null, "nodeId": ""}, {"name": "vids", "value": "$6b2b3e41fde3866cd8da63cd-rowid$", "type": null, "nodeId": ""}, {"name": "vcosts", "value": "$6b2b3e41fde3866cd8da63cd-6aa90c69f363582dd37a6229$", "type": null, "nodeId": ""}, {"name": "vfactors", "value": "$6b2b3e41fde3866cd8da63cd-6b2a24cd60452c88e554f910$", "type": null, "nodeId": ""}, {"name": "vkeeps", "value": "$6b2b3e41fde3866cd8da63cd-6b10c350050e3b2a11cdfb9e$", "type": null, "nodeId": ""}, {"name": "wids", "value": "$6b2b3e43fde3866cd8da73c0-rowid$", "type": null, "nodeId": ""}, {"name": "wstates", "value": "$6b2b3e43fde3866cd8da73c0-6b29326260452c88e554ae62$", "type": null, "nodeId": ""}, {"name": "wreals", "value": "$6b2b3e43fde3866cd8da73c0-6b29326260452c88e554ae6c$", "type": null, "nodeId": ""}, {"name": "wexpecteds", "value": "$6b2b3e43fde3866cd8da73c0-6b29326260452c88e554ae6b$", "type": null, "nodeId": ""}, {"name": "wqtys", "value": "$6b2b3e43fde3866cd8da73c0-6b29326260452c88e554ae6a$", "type": null, "nodeId": ""}, {"name": "wrates", "value": "$6b2b3e43fde3866cd8da73c0-6b2b3d773c113f1770605fe8$", "type": null, "nodeId": ""}, {"name": "wmodes", "value": "$6b2b3e43fde3866cd8da73c0-6b2b3d773c113f1770605fe9$", "type": null, "nodeId": ""}, {"name": "wids_2", "value": "$6b2b3e45f628c04aa3334fa1-rowid$", "type": null, "nodeId": ""}, {"name": "wstates_2", "value": "$6b2b3e45f628c04aa3334fa1-6b29326260452c88e554ae62$", "type": null, "nodeId": ""}, {"name": "wreals_2", "value": "$6b2b3e45f628c04aa3334fa1-6b29326260452c88e554ae6c$", "type": null, "nodeId": ""}, {"name": "wexpecteds_2", "value": "$6b2b3e45f628c04aa3334fa1-6b29326260452c88e554ae6b$", "type": null, "nodeId": ""}, {"name": "wqtys_2", "value": "$6b2b3e45f628c04aa3334fa1-6b29326260452c88e554ae6a$", "type": null, "nodeId": ""}, {"name": "wrates_2", "value": "$6b2b3e45f628c04aa3334fa1-6b2b3d773c113f1770605fe8$", "type": null, "nodeId": ""}, {"name": "wmodes_2", "value": "$6b2b3e45f628c04aa3334fa1-6b2b3d773c113f1770605fe9$", "type": null, "nodeId": ""}, {"name": "making", "value": "$6b2b3e37becccd95cf068a6a-6b200bba6833155b66a63a41$", "type": null, "nodeId": ""}, {"name": "extra", "value": "$6b2b3e3abecccd95cf06a019-6b2b3d723c113f1770605fc6$", "type": null, "nodeId": ""}, {"name": "bids", "value": "$6b2b3e46becccd95cf06b9b8-rowid$", "type": null, "nodeId": ""}, {"name": "bproducts", "value": "$6b2b3e46becccd95cf06b9b8-6b2b3d6f3c113f1770605fb8$", "type": null, "nodeId": ""}, {"name": "bqtys", "value": "$6b2b3e46becccd95cf06b9b8-6b29ff16bb0a1fd6d9c15f23$", "type": null, "nodeId": ""}, {"name": "bshares", "value": "$6b2b3e46becccd95cf06b9b8-6b2b3d6dee32e0febcf13bc9$", "type": null, "nodeId": ""}, {"name": "landed", "value": "$6b2b7e8bffa867db9115c173-number_fx_id$", "type": null, "nodeId": ""}, {"name": "last", "value": "$6038a1cbf18158039fb40e68-9ea30dc860274684aff12f70$", "type": null, "nodeId": ""}]