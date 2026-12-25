// What are its components for?
// What the components of a manufacturing order need (mfgcomponents.py).
// Odoo 20.0: mrp/models/mrp_production.py _compute_move_raw_ids, _get_moves_raw_values (bill lines × quantity, rounded up), _split_productions;
// mrp/wizard/change_production_qty.py (open components × new ÷ old, rounded up). ES5 only: a code step runs on Node 10. Everything comes in as text.
// Offline cases: node nocoly/build/mfg_components_check.js
//
// mode 'plan': are the components worked out for the order as it is now?
//   In: bill, product, unit (record ids), qty, ratio and fit (order_units.js: the bill's units in one unit of the order; whether they go together), size (the
//       quantity the bill is for), key (what they were worked out for last; "given": they came from another order and stay as they are)
//   Out: todo '1' when they have to be worked out; key, for this order; factor, how many times the bill is made; bill '1' when there is one
// mode 'run': nothing but the run
// mode 'line': qty (on the bill), factor, type (of the product), service (what a service is called, its key or its label) → qty, make ('0' for a service)
// mode 'work': transfer (the order's components transfer, a record id), state (its status), need (a component to hand over), left (the transfer a cancelled move is
//   still on) → work '1' when there is something to do; make '1' when a new transfer is needed; off '1' when cancelled moves leave the transfer there is
// mode 'hand': demand, handed (what stock was asked for last), move (record id), state (the move's status) → act:
//   new · demand (the move takes the new quantity) · cancel (nothing is needed any more) · forget (its move is gone) · back (used up: the line shows what was) · none
// mode 'scale': how 'change' (Change Quantity: asked ÷ planned) or 'share' (Produce: made ÷ planned), demand, handed, moved (the demand of its move now, empty
//   without one) → qty, handed, rest (what goes to the backorder), more '1' when there is a rest
// mode 'ask' (Change Quantity): ref, state, asked, planned, unit (its name), producing, works (how many work orders) → go, why (the words when it cannot be),
//   asked, follow '1' when Quantity Producing takes the new quantity as well
// Every mode gives back run: the id of the run, which a text of a workflow holds and a condition cannot name.
function one(v) {                                          // a list of one, as a relation step gives it, is its entry
  if (Array.isArray(v)) return one(v[0]);
  var s = v === undefined || v === null ? '' : String(v).trim();
  if (s.charAt(0) === '[' && s.charAt(s.length - 1) === ']') { try { var j = JSON.parse(s); if (Array.isArray(j)) return one(j[0]); } catch (e) {} }
  return s;
}
function num(v) { var n = parseFloat(one(v).replace(/[^0-9.eE\-]/g, '')); return isNaN(n) ? 0 : n; }
function near(n) { return Math.round(n * 1e4) / 1e4; }     // four decimals, as the Demand of a stock move
function up(n) { return Math.ceil(n * 1e4 - 0.01) / 1e4; }  // the hundredth of the last decimal is what a factor such as 1/3 is off
function ended(s) { return s === 'Done' || s === 'Cancelled'; }

var mode = one(input.mode);
if (mode === 'plan') {
  var bill = one(input.bill), had = one(input.key), qty = num(input.qty);
  var key = [bill, one(input.product), one(input.unit), String(near(qty))].join('|');
  output = {todo: had === key || had.slice(0, 5) === 'given' || one(input.fit) === '0' ? '0' : '1', key: key, bill: bill ? '1' : '0',
            factor: String(Number((qty * (num(input.ratio) || 1) / (num(input.size) || 1)).toPrecision(12)))};
} else if (mode === 'line') {
  var type = one(input.type), services = one(input.service).split(',');
  output = {qty: String(up(num(input.qty) * num(input.factor))), make: type && services.indexOf(type) >= 0 ? '0' : '1'};
} else if (mode === 'work') {
  var held = one(input.transfer), open = held && !ended(one(input.state)), stays = open && one(input.left) === held;
  output = {work: one(input.need) || stays ? '1' : '0', make: one(input.need) && !open ? '1' : '0', off: open ? '1' : '0'};
} else if (mode === 'hand') {
  var want = near(num(input.demand)), gave = near(num(input.handed)), move = one(input.move), at = one(input.state), act = 'none';
  if (!move || at === 'Cancelled') act = want > 0 ? 'new' : move || gave ? 'forget' : 'none';
  else if (at === 'Done') act = want === gave ? 'none' : 'back';
  else if (want <= 0) act = 'cancel';
  else if (want !== gave) act = 'demand';
  output = {act: act};
} else if (mode === 'run') {
  output = {};
} else if (mode === 'ask') {
  var to = Math.round(num(input.asked) * 100) / 100, is = num(input.planned), ref = one(input.ref), unit = one(input.unit), stage = one(input.state), why = '-';
  if (stage !== 'Confirmed' && stage !== 'In Progress' && stage !== 'To Close') why = ref + ' is not being made: its quantity stays as it is.';
  else if (to <= 0) why = 'The quantity of ' + ref + ' was not changed: type a number above 0.';
  else if (to === is) why = ref + ' is for ' + to + (unit ? ' ' + unit : '') + ' already.';
  output = {go: why === '-' ? '1' : '0', why: why, asked: String(to), follow: num(input.producing) > 0 && !num(input.works) ? '1' : '0'};
} else {
  var share = one(input.how) === 'share', planned = num(input.planned), now = num(input.demand), was = num(input.handed), moved = one(input.moved);
  var by = planned ? (share ? num(input.made) : num(input.asked)) / planned : 1;
  if (share) {
    var held = moved ? num(moved) : near(was * by), left = near(now) === near(was) && moved ? held : near(now * by);
    output = {qty: String(left), handed: String(held), rest: String(Math.max(near(now - left), 0)), more: near(now - left) > 0 ? '1' : '0'};
  } else output = {qty: String(up(now * by)), handed: String(was), rest: '0', more: '0'};
}
output.run = one(input.run);

// INPUTS [{"name": "mode", "value": "plan", "type": null, "nodeId": ""}, {"name": "bill", "value": "$6b2b28cbe4b29d3f7d043b5c-rowid$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6b2b28c9fde3866cd8c26c73-rowid$", "type": null, "nodeId": ""}, {"name": "unit", "value": "$6b2b28c9ffa867db91e36778-rowid$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2b28c7fde3866cd8c26a30-6b200bba6833155b66a63a3e$", "type": null, "nodeId": ""}, {"name": "ratio", "value": "$6b2b28cefde3866cd8c26e8a-ratio$", "type": null, "nodeId": ""}, {"name": "fit", "value": "$6b2b28cefde3866cd8c26e8a-fit$", "type": null, "nodeId": ""}, {"name": "size", "value": "$6b2b28cbe4b29d3f7d043b5c-6b200b777b41a95eb722be22$", "type": null, "nodeId": ""}, {"name": "key", "value": "$6b2b28c7fde3866cd8c26a30-6b2b28534c38d63d3e7f9be0$", "type": null, "nodeId": ""}, {"name": "run", "value": "$5d39140d381d42d20db0c4da-instanceId$", "type": null, "nodeId": ""}]