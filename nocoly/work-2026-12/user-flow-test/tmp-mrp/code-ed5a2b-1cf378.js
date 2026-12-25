// What it does to the goods since
// Landed costs as Odoo 20.0 works them out (stock_landed_costs/models/stock_landed_cost.py get_valuation_lines, _check_sum,
// _create_accounting_entries), and what a receipt whose value changes afterwards does to the goods that left since
// (stock_account product.py _run_avco, _run_fifo, stock_move.py _set_value). For landedcosts.py and makecost.py; offline
// cases, with the figures of Odoo's own tests: node nocoly/build/landed_check.js
//
// mode 'start'   one validation at a time. In: busy (the stamp of a run at work, if any), now   Out: stamp, problem
// mode 'plan'    can the costs be shared out? In: applied (how many adjustments are in the value of stock already), by (what
//                Apply On reads: Transfers or Manufacturing Orders), chosen orders (the ids of either), lines (the ids of the
//                additional costs), counted ('1' once the movements are), n (how many movements of goods with a value the
//                transfers or the orders hold)   Out: problem
// mode 'split'   one additional cost over the movements of goods.
//                In: line lname price method (the cost line: its id, description, cost, split method), options (JSON {a split
//                method's label, or its key: equal | quantity | value | weight | volume}), cost (the landed cost), apply (the
//                products it is for: none, all), and one list per column of the movements: ids products codes names qtys values
//                weights volumes (weight and volume of one unit)
//                Out: rows (an adjustment each: name line move product qty weight volume former extra cost), count
// mode 'check'   may the landed cost be posted?
//                In: status draft (the status, and what Draft reads as), by chosen orders (as for plan), message (what Compute
//                said), journal, lids lnames lprices laccounts (its additional costs), and per adjustment: ids lines moves
//                amounts valuations (its category's: only goods booked at once need an entry) done (already in the value of
//                stock); options (JSON {a valuation's key: its label})
//                Out: problem (what to tell, or ''), rows (a movement each: move, extra), count
// mode 'carry'   a receipt's value changes by `extra`: what happens to it, to the goods that left since, and to the cost.
//                In: extra, method (the costing method), options (JSON {a method's key: its label}), me kind qty value amount date ctime (the receipt),
//                cost (the product's), held opened (what its valued movements hold now, and what it opened with), typed (dates
//                on which its cost was typed by hand), n (how many movements it has since that day), inlater outlater (what
//                came in since, the receipt included, and what left: read past a hundred), and per movement since that day:
//                ids kinds qtys values amounts dates ctimes
//                Out: value cost amount (the receipt's), rows (a movement that left, each: move value cost amount extra),
//                count, newcost ('' when the product's cost stays), lost (what is in no movement and in no
//                stock on hand any more, as a change of value: negative), lostfor (the quantity on hand), oldcost
// mode 'entry'   the journal items: In: name (the landed cost's), date, lids laccounts (its additional costs: their accounts' ids),
//                and per adjustment: ids lines names amounts valuations stocks (the stock account's id) done; options as for check
//                Out: items, count, problem (some goods did not get their share)
// mode 'bill'    the additional cost a line of a vendor bill gives. In: subtotal, rate (ringgit for one of the bill's currency;
//                empty: ringgit), type (the document's), options (JSON {a type's key: its label}), split (the product's split
//                method), splits (JSON {a method's label, or its key: its key}), equal (the key of Equal), product label
//                Out: cost (a credit note takes a cost back), split, name
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100; }
function Q(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-12) * 1000000) / 1000000; }
function money(x) { var r = R(x); return (r === 0 ? 0 : r).toFixed(2); }
function qty(x) { var q = Q(x); return String(q === 0 ? 0 : q); }
function has(v) { var s = str(v); return s !== '' && s !== 'null' && s !== 'undefined' && s !== '[]'; }
function yes(v) { return ['1', '1.0', 'true'].indexOf(str(v).toLowerCase()) >= 0; }
function list(v) {
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = str(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
// The figures of a search read from both ends (the first hundred, and the last hundred in the opposite order): each record
// once, in the first search's order. `key` is the column of the record ids.
function table(key, columns) {
  var out = [], seen = {}, first = list(input[key]), last = list(input[key + '_2']), i;
  function row(ids, at, end) {
    var r = {id: str(ids[at])};
    columns.forEach(function (c) { r[c] = list(input[c + end])[at]; });
    seen[r.id] = 1;
    return r;
  }
  for (i = 0; i < first.length; i++) if (str(first[i]) && !seen[str(first[i])]) out.push(row(first, i, ''));
  for (i = last.length - 1; i >= 0; i--) if (str(last[i]) && !seen[str(last[i])]) out.push(row(last, i, '_2'));
  return out;
}
function uuid(v) { var m = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.exec(str(v)); return m ? m[0] : ''; }
function rm(x) { return 'RM ' + R(x).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
// What the costs are for, and what is chosen of it
function asked() { return /order/i.test(str(input.by)) ? 'manufacturing orders' : 'transfers'; }
function chosen() { return list(asked() === 'transfers' ? input.chosen : input.orders).filter(uuid); }
// An option reaches a step as its label or as its key: `options` (JSON {either: what it means}) knows both
function meaning(v) {
  var known = {}, s = str(v);
  try { known = JSON.parse(str(input.options) || '{}'); } catch (e) {}
  if (s.charAt(0) === '[') { var l = list(s); s = str(l[0] && l[0].value !== undefined ? l[0].value : l[0]); }
  return String(known[s] || s).toLowerCase();
}
function atOnce(v) { return meaning(v).indexOf('perpetual') >= 0; }
var FULL = 100, mode = str(input.mode);

if (mode === 'start') {
  var moment = function (v) { var m = /(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(str(v)); return m ? Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5], m[6]) : 0; };
  var began = moment(input.busy), at = moment(input.now);
  output = {stamp: str(input.now).slice(0, 19) + ' ' + Math.floor(Math.random() * 1e9),
            problem: began && at - began < 15 * 60 * 1000 && at - began > -60 * 1000 && at - began >= 3 * 1000 ? 'This is being validated at the moment. Look again in a minute.' : ''};
} else if (mode === 'plan') {
  var n = Math.round(num(input.n)), costs = list(input.lines).filter(uuid).length;
  output = {problem: num(input.applied) ? 'Part of these costs is in the value of stock already. Press Validate to finish it.'
    : !chosen().length ? 'Choose the ' + asked() + ' these costs belong to first.'
    : !costs ? 'Add at least one additional cost first.'
    : !yes(input.counted) ? ''
    : !n ? 'None of the goods in these ' + asked() + ' has a value yet, so there is nothing to add the costs to.'
    : n > FULL ? 'These ' + asked() + ' hold ' + n + ' movements of goods, and one landed cost can take ' + FULL + '. Make several landed costs.'
    : n * costs > 2 * FULL ? costs + ' additional costs over ' + n + ' movements of goods make ' + n * costs + ' adjustments, and one landed cost can take ' + 2 * FULL + '. Make several landed costs.' : ''};
} else if (mode === 'split') {
  var how = ['quantity', 'value', 'weight', 'volume'].indexOf(meaning(input.method)) >= 0 ? meaning(input.method) : 'equal', price = num(input.price);
  var only = {}, any = false;
  list(input.apply).forEach(function (p) { if (uuid(p)) { only[uuid(p)] = 1; any = true; } });
  var moves = table('ids', ['products', 'codes', 'names', 'qtys', 'values', 'weights', 'volumes']).map(function (m) {
    var q = Math.abs(num(m.qtys));
    return {id: m.id, product: uuid(m.products), called: str(m.codes) || str(m.names), quantity: q, value: R(Math.abs(num(m.values))),
            weight: num(m.weights) * q, volume: num(m.volumes) * q};
  }).filter(function (m) { return m.quantity > 0 && (!any || only[m.product]); });
  var whole = 0, given = 0;
  if (how !== 'equal') moves.forEach(function (m) { whole += m[how]; });
  var rows = moves.map(function (m) {
    // nothing to go by (no weights, say): shared equally, as Odoo does
    var part = R(how !== 'equal' && whole ? m[how] * (price / whole) : price / moves.length);
    given += part;
    return {name: (str(input.lname) ? str(input.lname) + ' - ' : '') + m.called, line: str(input.line), move: m.id, product: m.product, qty: qty(m.quantity),
            weight: qty(m.weight), volume: qty(m.volume), former: money(m.value), part: part, cost: str(input.cost)};
  });
  // what rounding leaves over goes to the last one
  if (rows.length) rows[rows.length - 1].part += R(price - given);
  rows.forEach(function (r) { r.extra = money(r.part); delete r.part; });
  output = {rows: rows, count: String(rows.length)};
} else if (mode === 'check') {
  var problem = '', got = {}, sum = 0, total = 0, off = [], by = {}, order = [];
  var adjustments = table('ids', ['lines', 'moves', 'amounts', 'valuations', 'done']), names = list(input.lnames), prices = list(input.lprices), accounts = list(input.laccounts);
  adjustments.forEach(function (a) { var l = uuid(a.lines); got[l] = (got[l] || 0) + num(a.amounts); sum += num(a.amounts); });
  list(input.lids).forEach(function (id, i) {
    var p = R(num(prices[i])), g = R(got[uuid(id)] || 0);
    total += p;
    if (Math.abs(p - g) >= 0.005) off.push((str(names[i]) || 'Additional cost ' + (i + 1)) + ': ' + (g === 0 ? 'none of ' + rm(p) + ' is shared out' : rm(g) + ' of ' + rm(p) + ' is shared out'));
  });
  if (list(input.draft).map(str).indexOf(str(input.status)) < 0) problem = 'Only a landed cost in Draft can be validated.';
  else if (!chosen().length) problem = 'Choose the ' + asked() + ' these costs belong to first.';
  else if (!list(input.lids).length) problem = 'Add at least one additional cost first.';
  else if (!adjustments.length) problem = str(input.message) || 'The costs are not shared out yet. Press Compute first.';
  else if (off.length || Math.abs(R(sum) - R(total)) >= 0.005) problem = 'The costs and the valuation adjustments do not match. Press Compute to share them out again.' + (off.length ? '\n' + off.join('\n') : '');
  else if (adjustments.some(function (a) { return atOnce(a.valuations); })) {
    var bare = list(input.lids).map(function (id, i) { return has(accounts[i]) ? '' : str(names[i]) || 'Additional cost ' + (i + 1); }).filter(String);
    if (!has(input.journal)) problem = 'Choose a Journal first: these goods need a journal entry.';
    else if (bare.length) problem = 'Fill in the Account of ' + bare.join(', ') + ' first: the journal entry takes the cost off that account.';
  }
  if (!problem) adjustments.forEach(function (a) {
    if (yes(a.done)) return;
    var m = uuid(a.moves);
    if (!(m in by)) { by[m] = 0; order.push(m); }
    by[m] += num(a.amounts);
  });
  var steps = order.map(function (m) { return {move: m, extra: money(by[m])}; });
  output = {problem: problem, rows: steps, count: String(steps.length)};
} else if (mode === 'carry') {
  var extra = R(num(input.extra)), costing = meaning(input.method), q = Math.abs(num(input.qty)), cost = num(input.cost);
  var adds = str(input.kind) === 'in' && q ? extra : 0;                        // what left keeps its value, as does what has none
  var fifo = costing.indexOf('fifo') >= 0, standard = !fifo && costing.indexOf('average') < 0;
  var value = R(num(input.value) + adds), amount = R(num(input.amount) + (standard ? 0 : adds));
  var left = [], lost = 0, newcost = cost, onhand = num(input.held) + (fifo ? 0 : num(input.opened));
  if (!standard && Math.abs(adds) >= 0.005) {
    var all = table('ids', ['kinds', 'qtys', 'values', 'amounts', 'dates', 'ctimes']).map(function (m) {
      return {id: m.id, kind: str(m.kinds), q: Math.abs(num(m.qtys)), signed: num(m.qtys), value: num(m.values), amount: num(m.amounts), date: str(m.dates), ct: str(m.ctimes)};
    });
    var own = all.filter(function (m) { return m.id === str(input.me); })[0], mine = own || {date: str(input.date), ct: str(input.ctime)};
    var later = all.filter(function (m) {
      return m.id !== str(input.me) && (m.kind === 'in' || m.kind === 'out') && (m.date > mine.date || (m.date === mine.date && m.ct > mine.ct));
    }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.ct < b.ct ? -1 : a.ct > b.ct ? 1 : 0; });
    var typed = list(input.typed).map(str).filter(function (d) { return d && d > mine.date; }).sort(), exact = 0;
    if (num(input.n) > all.length) {
      // more movements since than can be followed one by one: they keep their value, and their part is noted as lost.
      // What is still there gets its share by how much came in and left in all
      var came = Math.max(Math.abs(num(input.inlater)) - q, 0), gone = Math.abs(num(input.outlater)), had = onhand - came + gone - q;
      if (fifo) {
        var still = Math.min(q, Math.max(0, Math.max(had, 0) + q - gone - Math.max(-had, 0))) * extra / q;
        if (onhand > 1e-9) newcost = cost + still / onhand;
        lost = extra - still;
      } else {
        var lift = typed.length ? 0 : extra / (Math.max(had, 0) + q + came);
        newcost = cost + lift;
        lost = extra - lift * Math.max(onhand, 0);
      }
    } else {
      var after = onhand;                                   // on hand right after the receipt
      later.forEach(function (m) { after -= m.signed; });
      var before = after - q;
      var leaves = function (m, share) {
        // rounded on the running total, so that the shares of many small deliveries still add up
        var r = R(exact + share) - R(exact);
        exact += share;
        if (Math.abs(r) >= 0.005) left.push({move: m.id, value: money(m.value - r), amount: money(m.amount - r), cost: String(Q(Math.abs(R(m.value - r)) / m.q)), extra: money(r)});
      };
      if (fifo) {
        // the units on hand when the receipt came in are numbered from 0, the receipt's own follow them; each delivery
        // takes the next ones. Below zero, the receipt's first units had gone before it came
        var each = extra / q, at0 = 0, from = Math.max(before, 0), to = before + q;
        later.forEach(function (m) {
          if (m.kind !== 'out') return;
          var took = Math.min(at0 + m.q, to) - Math.max(at0, from);
          if (took > 1e-9) leaves(m, took * each);
          at0 += m.q;
        });
        var rest = Math.max(0, to - Math.max(at0, from)) * each;
        if (onhand > 1e-9) newcost = cost + rest / onhand;
        else if (!later.some(function (m) { return m.kind === 'in' && m.q; })) newcost = Math.abs(value) / q;      // none left: what the last receipt cost
        lost = extra - exact - rest;
      } else {
        // the average rises by `up` a unit; a later receipt spreads it over more goods, a cost typed by hand ends it
        var up = before > 1e-9 ? extra / after : extra / q, on = after;
        later.forEach(function (m) {
          if (typed.length && typed[0] <= m.date) up = 0;
          if (m.kind === 'out') { if (up) leaves(m, up * m.q); on -= m.q; }
          else { up = on > 1e-9 ? up * on / (on + m.q) : 0; on += m.q; }
        });
        if (typed.length) up = 0;
        newcost = cost + up;
        lost = extra - exact - up * onhand;
      }
    }
    lost = Math.abs(lost) < 0.005 ? 0 : R(lost);
  }
  output = {value: money(value), amount: money(amount), cost: String(q ? Q(Math.abs(value) / q) : 0), rows: left, count: String(left.length), newcost: Math.abs(R(newcost) - R(cost)) >= 0.005 ? money(newcost) : '',
            lost: lost ? money(-lost) : '', lostfor: qty(onhand), oldcost: money(cost)};
} else if (mode === 'entry') {
  var pairs = [], wrong = '', day = str(input.date).slice(0, 10), account = {}, credits = list(input.laccounts);
  list(input.lids).forEach(function (id, i) { account[uuid(id)] = uuid(credits[i]); });
  var shares = table('ids', ['lines', 'names', 'amounts', 'valuations', 'stocks', 'done']), behind = shares.filter(function (a) { return !yes(a.done); });
  if (behind.length) wrong = behind.length + ' of ' + shares.length + ' valuation adjustments could not be added to the value of stock. Press Validate again to finish.';
  shares.forEach(function (a) {
    var x = R(num(a.amounts)), stock = uuid(a.stocks), credit = account[uuid(a.lines)] || '';
    if (!atOnce(a.valuations) || !stock || x === 0) return;
    if (!credit) wrong = wrong || 'Fill in the Account of each additional cost: the entry takes the cost off it.';
    pairs.push({name: str(a.names), stock: stock, credit: credit, x: x});
  });
  if (2 * pairs.length > FULL) {                        // a step writes a hundred lines at most: one pair for the same two accounts
    var one = {}, kept = [];
    pairs.forEach(function (p) {
      var k = p.stock + p.credit;
      if (!one[k]) { one[k] = {name: '', stock: p.stock, credit: p.credit, x: 0, n: 0}; kept.push(one[k]); }
      one[k].x += p.x; one[k].n += 1;
    });
    pairs = kept.filter(function (p) { p.name = p.n + ' valuation adjustments of ' + str(input.name); return R(p.x) !== 0; });
  }
  var items = [], item = function (name, account, x) {
    return {name: name, date: day, partner: '', account: account, debit: money(x > 0 ? x : 0), credit: money(x < 0 ? -x : 0), due: day,
            kind: 'Product', tax: '', taxes: '', grids: '', seq: String((items.length + 1) * 10), amtc: '', cur: '', base: ''};
  };
  if (!wrong) pairs.forEach(function (p) { items.push(item(p.name, p.stock, p.x)); items.push(item(p.name, p.credit, -p.x)); });
  output = {items: items, count: String(items.length), problem: wrong};
} else if (mode === 'bill') {
  var rate = num(input.rate) > 0 ? num(input.rate) : 1, splits = {}, method = list(input.split)[0], back = meaning(input.type).indexOf('credit') >= 0;
  try { splits = JSON.parse(str(input.splits) || '{}'); } catch (e) {}
  method = str(method && method.value !== undefined ? method.value : method);
  output = {cost: money((back ? -1 : 1) * num(input.subtotal) * rate), split: splits[method] || str(input.equal), name: str(input.product) || str(input.label)};
}

// INPUTS [{"name": "mode", "value": "carry", "type": null, "nodeId": ""}, {"name": "extra", "value": "$6038a1cbf18158039fb40e68-126059d0e8a9470a87af29a1$", "type": null, "nodeId": ""}, {"name": "method", "value": "$6b2b1d15f628c04aa31c93b4-6b2bc0cbee32e0febcf2ca44$", "type": null, "nodeId": ""}, {"name": "options", "value": "{\"1f5a42bd-d311-5890-8f9a-27eabaade2e2\": \"Standard Price\", \"16673f3c-6d7f-5c77-b010-00df79ca4b95\": \"Average Cost (AVCO)\", \"b27200c9-fa4f-5885-8044-01d2d1e1d615\": \"First In First Out (FIFO)\"}", "type": null, "nodeId": ""}, {"name": "me", "value": "$6b2b1cf9e4b29d3f7dff7a79-rowid$", "type": null, "nodeId": ""}, {"name": "kind", "value": "$6b2b1cf9e4b29d3f7dff7a79-6b1792347b41a95eb7211645$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2b1cf9e4b29d3f7dff7a79-6b1792347b41a95eb7211642$", "type": null, "nodeId": ""}, {"name": "value", "value": "$6b2b1cf9e4b29d3f7dff7a79-6b1792347b41a95eb721163f$", "type": null, "nodeId": ""}, {"name": "amount", "value": "$6b2b1cf9e4b29d3f7dff7a79-6b17a888e65be97d2481de5c$", "type": null, "nodeId": ""}, {"name": "date", "value": "$6b2b1cf9e4b29d3f7dff7a79-6b1792347b41a95eb7211641$", "type": null, "nodeId": ""}, {"name": "ctime", "value": "$6b2b1cf9e4b29d3f7dff7a79-ctime$", "type": null, "nodeId": ""}, {"name": "cost", "value": "$6b2b1d10ffa867db91dac559-6aa90c69f363582dd37a6229$", "type": null, "nodeId": ""}, {"name": "held", "value": "$6b2b1d1dffa867db91dad34a-number_fx_id$", "type": null, "nodeId": ""}, {"name": "opened", "value": "$6b2b1d20f628c04aa31cb1b4-number_fx_id$", "type": null, "nodeId": ""}, {"name": "typed", "value": "$6b2b1d23f628c04aa31cb9a7-6b179250050e3b2a11cf36d2$", "type": null, "nodeId": ""}, {"name": "n", "value": "$6b2b1d29f628c04aa31cdad8-number_fx_id$", "type": null, "nodeId": ""}, {"name": "inlater", "value": "$6b2b1d2af628c04aa31cdf00-number_fx_id$", "type": null, "nodeId": ""}, {"name": "outlater", "value": "$6b2b1d2cf628c04aa31ce948-number_fx_id$", "type": null, "nodeId": ""}, {"name": "ids", "value": "$6b2b1d26becccd95cfed87dc-rowid$", "type": null, "nodeId": ""}, {"name": "kinds", "value": "$6b2b1d26becccd95cfed87dc-6b1792347b41a95eb7211645$", "type": null, "nodeId": ""}, {"name": "qtys", "value": "$6b2b1d26becccd95cfed87dc-6b1792347b41a95eb7211642$", "type": null, "nodeId": ""}, {"name": "values", "value": "$6b2b1d26becccd95cfed87dc-6b1792347b41a95eb721163f$", "type": null, "nodeId": ""}, {"name": "amounts", "value": "$6b2b1d26becccd95cfed87dc-6b17a888e65be97d2481de5c$", "type": null, "nodeId": ""}, {"name": "dates", "value": "$6b2b1d26becccd95cfed87dc-6b1792347b41a95eb7211641$", "type": null, "nodeId": ""}, {"name": "ctimes", "value": "$6b2b1d26becccd95cfed87dc-ctime$", "type": null, "nodeId": ""}]