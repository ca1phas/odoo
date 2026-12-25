// What it takes and costs
// What a product costs by its bill of materials, and the overview of the bill: structure, quantities, cost, stock, as Odoo 20.0
// (mrp/report/mrp_report_bom_structure.py, mrp_account/models/product.py _compute_bom_price). For billcost.py; offline cases:
// node nocoly/build/billcost_check.js
//
// A bill is read with everything under it, ten bills a pass. What is read is kept as one text (data) on the bill of the overview:
//   {B: {bill: {n name, t product, v variant, k kit, q quantity, f factor of its unit, u unit, x extra cost, l lines, s sequence, o operations,
//    y by-products}}, H: {bill: head only, not opened yet}, V: {variant: {n name, c cost, f factor, u unit, h on hand, r free, s stored, t product, b bill}}}
//
// mode 'next'  In: data, root (the bill). Out: b1 … b10 (the bills to read), any ('1': there are some)
// mode 'take'  In: data, root, b1 … b10, and columns: heads of bills h…, lines l…, operations o…, work centers w…, capacities c…,
//              by-products y…, variants v…, stock that is reserved r…; kits internal (what those options read as). Out: data,
//              left ('1': there are more bills to read)
// mode 'tree'  In: data, root, qty (how much to make, in the bill's unit; '' for the bill's own quantity), deep ('1': there was more
//              than the passes could read), variant, first (the variant the bill is for, else the product's first), factor ownunit (the product's own unit). Out: problem, rows rows2 (the lines, a hundred each), count, unit (cost of
//              one in the product's own unit), more ('1': rows2 is not empty), total, qty, can (how many can be made from stock), said (kept on the bill), tell (the notice)
function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function yes(v) { return ['1', '1.0', 'true'].indexOf(str(v).toLowerCase()) >= 0; }
function list(v) {
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = str(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
function uuid(v) { var m = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.exec(str(v)); return m ? m[0] : ''; }
function title(v) {
  if (v && typeof v === 'object') { var x = Object.prototype.toString.call(v) === '[object Array]' ? v[0] : v; return x && typeof x === 'object' ? str(x.name || x.value) : str(x); }
  var s = str(v);
  if (s.charAt(0) === '[' || s.charAt(0) === '{') { try { return title(JSON.parse(s)); } catch (e) {} }
  return s;
}
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100; }
function rm(x) { return 'RM ' + R(x).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function q4(x) { return String(Math.round(x * 10000) / 10000); }
// The figures of a search, read from one end or from both: each record once
function table(prefix, columns) {
  var out = [], seen = {};
  ['', '_2'].forEach(function (end) {
    list(input[prefix + 'id' + end]).forEach(function (id, i) {
      var r = {id: uuid(id)};
      if (!r.id || seen[r.id]) return;
      seen[r.id] = 1;
      columns.forEach(function (c) { r[c] = list(input[prefix + c + end])[i]; });
      out.push(r);
    });
  });
  return out;
}
function read() { try { var d = JSON.parse(str(input.data)); if (d && d.B) return d; } catch (e) {} return {B: {}, H: {}, V: {}}; }
// the bills that are reached from the root and not read yet, nearest first
function open(d, root) {
  var out = [], seen = {}, queue = [root];
  while (queue.length) {
    var b = queue.shift();
    if (!b || seen[b]) continue;
    seen[b] = 1;
    if (!d.B[b]) { out.push(b); continue; }
    d.B[b].l.forEach(function (l) { var v = d.V[l[0]]; if (v && v.b) queue.push(v.b); });
  }
  return out;
}
var mode = str(input.mode), KIT = 'kit';

if (mode === 'next') {
  var todo = open(read(), uuid(input.root)).slice(0, 10);
  output = {any: todo.length ? '1' : ''};
  for (var i = 0; i < 10; i++) output['b' + (i + 1)] = todo[i] || '';
} else if (mode === 'take') {
  var d = read(), root = uuid(input.root), asked = [], kits = list(input.kits);
  for (i = 1; i <= 10; i++) if (uuid(input['b' + i])) asked.push(uuid(input['b' + i]));
  table('h', ['n', 'c', 't', 'v', 'k', 'q', 'f', 'u', 'x', 's', 'a']).forEach(function (h) {
    if (d.B[h.id]) return;
    d.H[h.id] = {n: title(h.n) + (str(h.c) ? ' (' + str(h.c) + ')' : ''), t: uuid(h.t), v: uuid(h.v), k: kits.indexOf(title(h.k)) >= 0 ? 1 : 0, q: num(h.q) || 1, f: num(h.f) || 1, u: title(h.u), x: num(h.x), s: num(h.s), a: yes(h.a) ? 1 : 0};
  });
  var centers = {}, caps = {};
  table('w', ['n', 'r', 'e', 's', 'c']).forEach(function (w) { centers[w.id] = w; });
  table('c', ['w', 'p', 'u', 'f', 'c', 's', 'e']).forEach(function (c) { (caps[uuid(c.w)] = caps[uuid(c.w)] || []).push([uuid(c.p), title(c.u), num(c.f) || 1, num(c.c), num(c.s), num(c.e)]); });
  asked.forEach(function (b) {
    var h = d.H[b] || {n: '', t: '', v: '', k: 0, q: 1, f: 1, u: '', x: 0, s: 0};
    d.B[b] = {n: h.n, t: h.t, v: h.v, k: h.k, q: h.q, f: h.f, u: h.u, x: h.x, s: h.s || 0, l: [], o: [], y: []};
    delete d.H[b];
  });
  var bySeq = function (a, b) { return num(a.s) - num(b.s); };
  table('l', ['b', 'p', 'q', 'f', 'u', 's']).sort(bySeq).forEach(function (l) { var b = d.B[uuid(l.b)]; if (b && asked.indexOf(uuid(l.b)) >= 0 && uuid(l.p)) b.l.push([uuid(l.p), num(l.q), num(l.f) || 1, title(l.u)]); });
  table('o', ['b', 'n', 'w', 'm', 's', 'a']).sort(bySeq).forEach(function (o) {
    var b = d.B[uuid(o.b)], w = centers[uuid(o.w)] || {};
    if (!b || asked.indexOf(uuid(o.b)) < 0 || !yes(o.a)) return;
    b.o.push([str(o.n), title(w.n), num(o.m), num(w.r), num(w.e) || 100, num(w.s), num(w.c), caps[uuid(o.w)] || []]);
  });
  table('y', ['b', 'n', 'q', 'u', 'h', 's']).sort(bySeq).forEach(function (y) { var b = d.B[uuid(y.b)]; if (b && asked.indexOf(uuid(y.b)) >= 0) b.y.push([title(y.n), num(y.q), title(y.u), num(y.h)]); });
  // a component is made by the first bill for just this variant, else for the product (Odoo: _bom_find, by sequence)
  var find = function (v, t) {
    var best = '', rank = null;
    [d.B, d.H].forEach(function (all) {
      Object.keys(all).forEach(function (b) {
        var x = all[b];
        if (x.a === 0 || (x.v ? x.v !== v : x.t !== t || !t)) return;
        var r = [x.s || 0, x.v ? 0 : 1, b];
        if (rank === null || r[0] < rank[0] || (r[0] === rank[0] && (r[1] < rank[1] || (r[1] === rank[1] && r[2] < rank[2])))) { rank = r; best = b; }
      });
    });
    return best;
  };
  var fresh = {}, internal = list(input.internal);
  table('v', ['n', 'c', 'f', 'u', 'h', 's', 't']).forEach(function (v) {
    fresh[v.id] = d.V[v.id] = {n: str(v.n), c: num(v.c), f: num(v.f) || 1, u: title(v.u), h: num(v.h), r: num(v.h), s: yes(v.s) ? 1 : 0, t: uuid(v.t), b: ''};
  });
  // free to use: on hand, less what is reserved of our own goods in our own places
  table('r', ['p', 'q', 'g', 'o']).forEach(function (r) { var v = fresh[uuid(r.p)]; if (v && internal.indexOf(title(r.g)) >= 0 && !title(r.o)) v.r = Math.round((v.r - num(r.q)) * 1e6) / 1e6; });
  Object.keys(d.V).forEach(function (v) { if (!d.V[v].b) d.V[v].b = find(v, d.V[v].t); });
  // heads nobody asks for take room only
  var wanted = {};
  Object.keys(d.V).forEach(function (v) { wanted[d.V[v].b] = 1; });
  Object.keys(d.H).forEach(function (b) { if (!wanted[b]) delete d.H[b]; });
  output = {data: JSON.stringify(d), left: open(d, root).length ? '1' : ''};
} else if (mode === 'tree') {
  d = read(); root = uuid(input.root);
  var rows = [], problem = '', used = {}, top = d.B[root];
  var row = function (level, kind, name, quantity, unit, cost, more) {
    var r = {name: new Array(level + 1).join('· ') + name, kind: kind, level: String(level), qty: q4(quantity), unit: unit, cost: R(cost).toFixed(2), now: '', hand: '', free: '', status: '', product: '', seq: String(rows.length + 1)};
    Object.keys(more || {}).forEach(function (k) { r[k] = more[k]; });
    rows.push(r);
    return r;
  };
  var minutes = function (o, b, quantity, product) {
    var best = null, rank = 9, own = product ? product.u : '';
    o[7].forEach(function (c) {
      if ((c[0] && c[0] !== (product && product.id)) || !c[1] || (c[1] !== b.u && c[1] !== own)) return;
      var r = c[0] ? (c[1] === own ? 0 : 3) : (c[1] === b.u ? 1 : 2);
      if (r < rank) { rank = r; best = c; }
    });
    var capacity = b.q, setup = o[5], cleanup = o[6];
    if (best) { if (best[3] > 0) capacity = best[3] * best[2] / b.f; setup = best[4]; cleanup = best[5]; }
    return setup + cleanup + Math.ceil(quantity / capacity - 1e-9) * o[2] * 100 / o[4];
  };
  // {cost: as the overview shows it, every line rounded; exact: not rounded; can: how many can be made from what is free}
  var walk = function (key, quantity, level, path, product) {
    var b = d.B[key], names = path.map(function (k) { return d.B[k].n; });
    if (path.indexOf(key) >= 0) { problem = problem || 'These bills of materials go round in a circle: ' + names.slice(path.indexOf(key)).concat([b.n]).join(' → ') + '.'; return {cost: 0, exact: 0, can: 0}; }
    if (!b || problem) return {cost: 0, exact: 0, can: 0};
    var cost = 0, exact = 0, needs = {}, here = path.concat([key]);
    b.l.forEach(function (l) {
      var v = d.V[l[0]], amount = quantity / b.q * l[1];
      if (!v) return;
      if (v.b) {
        var sub = d.B[v.b], inner = amount * l[2] / ((sub || {}).f || 1), at = rows.length;
        var r = row(level + 1, sub && sub.k ? 'Kit' : 'Sub-assembly', v.n, amount, l[3], 0, {product: l[0]});
        var got = walk(v.b, inner, level + 1, here, {id: l[0], u: v.u});
        r.cost = R(got.cost).toFixed(2); cost += got.cost; exact += got.exact;
        stock(r, v, amount, l, l[0], true);
      } else {
        var price = v.c * l[2] / v.f * amount;
        r = row(level + 1, 'Component', v.n, amount, l[3], price, {product: l[0]});
        cost += R(price); exact += price;
        stock(r, v, amount, l, l[0], false);
      }
      if (v.s) needs[l[0]] = (needs[l[0]] || 0) + l[1] * l[2] / v.f;
    });
    b.o.forEach(function (o) {
      var time = minutes(o, b, quantity, product), price = time / 60 * o[3];
      row(level + 1, 'Operation', o[0] + (o[1] ? ' - ' + o[1] : ''), time, 'minutes', price);
      cost += R(price); exact += price;
    });
    var extra = b.k ? 0 : b.x * quantity, taken = 0;
    if (extra) row(level + 1, 'Extra Cost', 'Extra cost', quantity, b.u, extra);
    var before = cost + extra;
    b.y.forEach(function (y) {
      var share = y[1] > 0 ? y[3] / 100 : 0;
      taken += share;
      row(level + 1, 'By-product', y[0], quantity / b.q * y[1], y[2], before * share);
    });
    var part = Math.round((1 - taken) * 10000) / 10000, can = null;
    Object.keys(needs).forEach(function (p) { var n = needs[p] ? Math.floor(Math.max(d.V[p].r, 0) / needs[p] + 1e-9) : 0; can = can === null ? n : Math.min(can, n); });
    return {cost: before * part, exact: (exact + extra) * part, can: (can || 0) * b.q, stored: can !== null};
  };
  // free to use, less what lines above take of the same goods
  var stock = function (r, v, amount, l, p, made) {
    r.now = R(v.c * l[2] / v.f * amount).toFixed(2);
    if (!v.s) return;
    var one = l[2] / v.f, free = Math.max(v.r, 0), before = used[p] || 0, need = amount * one;
    used[p] = before + need;
    r.hand = q4(v.h / one); r.free = q4(free / one);
    var missing = Math.max(need - Math.max(free - before, 0), 0) / one;
    r.status = missing < 0.00005 ? 'Available' : q4(missing) + (made ? ' to make' : ' missing');
  };
  if (!top) problem = 'This bill of materials could not be read. Press the button again.';
  else if (yes(input.deep)) problem = 'This bill has more bills of materials under it than can be read in one go (eighty, eight levels deep).';
  else if (!top.l.length) problem = 'This bill of materials has no components yet.';
  var quantity = num(input.qty) > 0 ? num(input.qty) : top ? top.q : 1, mine = uuid(input.variant) || uuid(input.first);
  var got = {cost: 0, exact: 0, can: 0};
  if (!problem) {
    var first = row(0, 'Product', top.n, quantity, top.u, 0, {product: mine});
    got = walk(root, quantity, 0, [], {id: mine, u: title(input.ownunit)});
    first.cost = R(got.cost).toFixed(2);
    first.status = got.stored ? q4(got.can) + ' ready to produce' : '';
  }
  // the factor of the product's own unit: a dozen of the bill is twelve of the product
  var own = num(input.factor) || (top ? top.f : 1), one = top && !problem ? got.exact / quantity * own / top.f : 0;
  output = {problem: problem, rows: problem ? [] : rows.slice(0, 100), rows2: problem ? [] : rows.slice(100, 200), count: problem ? '0' : String(rows.length), more: !problem && rows.length > 100 ? '1' : '',
            unit: one.toFixed(4), cost: R(one).toFixed(2), total: R(got.cost).toFixed(2), qty: q4(quantity), can: q4(got.can),
            tell: problem || 'One costs ' + rm(one) + ' by ' + (top ? top.n : '') + '. Open the bill again to see what it takes.',
            said: problem || 'One costs ' + rm(one) + ' by ' + (top ? top.n : '') + '.' + (rows.length > 200 ? ' The first 200 of ' + rows.length + ' lines are shown.' : '')};
}

// INPUTS [{"name": "mode", "value": "tree", "type": null, "nodeId": ""}, {"name": "data", "value": "$6b2b77e0fde3866cd8f9ab55-6b2b76cf4c38d63d3e80f8d4$", "type": null, "nodeId": ""}, {"name": "root", "value": "$6b2b77e0fde3866cd8f9ab55-rowid$", "type": null, "nodeId": ""}, {"name": "qty", "value": "$6b2b76dde4b29d3f7d478338-6b2b76cf4c38d63d3e80f8d0$", "type": null, "nodeId": ""}, {"name": "deep", "value": "$6b2b77e0fde3866cd8f9ab55-6b2b76cf4c38d63d3e80f8d5$", "type": null, "nodeId": ""}, {"name": "variant", "value": "$6b2b77e3ffa867db910e954f-rowid$", "type": null, "nodeId": ""}, {"name": "first", "value": "$6b2b77e4f628c04aa3491649-rowid$", "type": null, "nodeId": ""}, {"name": "factor", "value": "$6b2b77e2becccd95cf1e283f-6b2a24cd3c113f17705ee4a9$", "type": null, "nodeId": ""}, {"name": "ownunit", "value": "$6b2b77e2becccd95cf1e283f-6aa8ea304720c515252be609$", "type": null, "nodeId": ""}]