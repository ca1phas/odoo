##### Which variants it should have 6b2a0230ffa867db91166c2a
// The variants of a product worked out from its attributes, as Odoo 20 does them (product_template_attribute_line.py
// _update_product_template_attribute_values; product_template.py _create_variant_ids, _filter_combinations_impossible_by_config;
// product_template_attribute_value.py unlink, _get_combination_name). For attributes.py's workflows. Offline cases, Odoo's own
// tests among them: node nocoly/build/variants_plan_check.js
//
// `mode` says which of three things is asked. A get-multiple's column arrives as a JSON array, one entry per record in the same
// order. A list that can be longer than a hundred is read from both ends: `x` the first hundred, `x_2` the last hundred the
// other way round; both are put together here by their record id.
//
// 'line': one attribute line of a product: which of its values the product lacks, and which come on or go off.
//   in   line, active          the line; its Active (a tick box: "1.0" or "0.0"; empty is taken as ticked)
//        pav pav_name pav_seq pav_price      the values the line lists: id, Value, Sequence, Default Extra Price   (both ends)
//        on on_value           the line's values on the product that are active: id, Value key                       (both ends)
//        off off_value         the product's values of this attribute that are not active, whatever line they were on (both ends)
//   out  make (value, name, seq, price), n_make; on_ids, n_on (come back, to this line); off_ids, n_off (go off)
// 'ids': the ids of the records of `ids`, sorted, with commas: ids_text.
// 'product': the variants of one product.
//   in   active, message       the product's Active; its Variants Message as it stands
//        line line_seq line_attr line_count            its attribute lines: id, Sequence, the attribute's Sequence, # Values
//        val val_name val_line val_attr val_seq val_out    its active values: id, Value, Line key, Attribute key, Sequence,
//                                                          Excluded ids                                             (both ends)
//        old old_name old_line old_attr old_seq            its values that are not active                           (both ends)
//        var var_combo var_text var_name var_hand          its active variants, oldest first: id, Combination, Variant
//                                                          Values, Display Name, On Hand                            (both ends)
//        arc arc_combo arc_text                            its archived variants, oldest first                      (both ends)
//        count                 how many variants it has, active and archived
//   out  act                   'make' (go on), 'say' (only the message changes) or 'none'
//        message, say          the Variants Message, and '1' when it is another one than now
//        make (values, combo, text, active), n_make    variants to add
//        back, n_back; gone, n_gone                    ids of the variants to bring back and to archive, with commas
//        again (variant, values, combo, text), n_again variants whose values or text change
//        pack, n_pack          the one plain variant that others replace: they take its Extra Packagings ('' and '0' for none)
//
// Differences from Odoo, all on purpose: a variant is always archived, never deleted; at most 200 combinations (Odoo: 1,000 new
// ones); a product with several variants typed by hand is refused rather than having them replaced.
var LIMIT = 200, FULL = 100, NODES = 200000;
function list(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') {
    try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) {}
  }
  return [s];
}
function str(v) {
  while (v && typeof v === 'object') v = Object.prototype.toString.call(v) === '[object Array]' ? v[0] : (v.value || v.name || v.key || '');
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' || s === '[]' ? '' : s;
}
function num(v) { var n = parseFloat(str(v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function off(v) { var s = str(v).toLowerCase(); return s === 'false' || (s !== '' && s !== 'true' && num(s) === 0); }
// the rows of one search, from both ends: [{id, <column>: text}]
function rows(key, cols) {
  var out = [], seen = {};
  function take(end, back) {
    var ids = list(input[key + end]), data = {}, i, r;
    cols.forEach(function (c) { data[c] = list(input[key + '_' + c + end]); });
    for (var k = 0; k < ids.length; k++) {
      i = back ? ids.length - 1 - k : k;
      r = {id: str(ids[i])};
      if (!r.id || seen[r.id]) continue;
      seen[r.id] = 1;
      cols.forEach(function (c) { r[c] = i < data[c].length ? str(data[c][i]) : ''; });
      out.push(r);
    }
  }
  take('', false);
  take('_2', true);
  return out;
}
function ids(text) { return str(text).split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; }); }
function key(set) { return set.slice().sort().join(','); }

function forLine() {
  var values = off(input.active) ? [] : rows('pav', ['name', 'seq', 'price']), wanted = {}, on = [], gone = [], make = [];
  values.forEach(function (v) { wanted[v.id] = v; });
  rows('on', ['value']).forEach(function (t) {
    if (wanted[t.value] && !wanted[t.value].has) wanted[t.value].has = 1; else gone.push(t.id);
  });
  rows('off', ['value']).forEach(function (t) {
    if (wanted[t.value] && !wanted[t.value].has) { wanted[t.value].has = 1; on.push(t.id); }
  });
  values.forEach(function (v) {
    if (!v.has) make.push({value: v.id, name: v.name, seq: String(num(v.seq)), price: num(v.price).toFixed(2)});
  });
  return {make: make, n_make: String(make.length), on_ids: on.join(','), n_on: String(on.length), off_ids: gone.join(','),
          n_off: String(gone.length)};
}

function forProduct() {
  var product_on = !off(input.active), now = str(input.message);
  function answer(o) {
    var out = {act: o.act, message: o.message || '', make: o.make || [], back: o.back || [], gone: o.gone || [],
               again: o.again || [], pack: o.pack || ''};
    out.n_make = String(out.make.length); out.n_back = String(out.back.length);
    out.n_gone = String(out.gone.length); out.n_again = String(out.again.length);
    out.back = out.back.join(','); out.gone = out.gone.join(',');
    out.n_pack = out.pack ? '1' : '0';
    out.say = out.message === now ? '0' : '1';
    if (out.act === 'none' && out.say === '1') out.act = 'say';
    return out;
  }
  function refuse(text) { return answer({act: 'none', message: text}); }

  // the lines, in Odoo's order: Sequence, then the attribute's own, then as they were added
  var lines = rows('line', ['seq', 'attr', 'count']), byLine = {}, V = {}, order = 0;
  lines.forEach(function (l, i) { l.at = i; l.values = []; l.all = []; });
  lines.sort(function (a, b) { return num(a.seq) - num(b.seq) || num(a.attr) - num(b.attr) || a.at - b.at; });
  lines.forEach(function (l, i) { l.at = i; byLine[l.id] = l; });
  function value(r, active) {
    V[r.id] = {id: r.id, name: r.name, line: r.line, attr: r.attr, seq: num(r.seq), at: order++, out: ids(r.out),
               active: active && !!byLine[r.line]};
  }
  rows('val', ['name', 'line', 'attr', 'seq', 'out']).forEach(function (r) { value(r, true); });
  rows('old', ['name', 'line', 'attr', 'seq']).forEach(function (r) { value(r, false); });
  // a value that is off may still name a line that is gone: it belongs with the line of the same attribute there is now
  var lineOfAttr = {};
  Object.keys(V).forEach(function (id) { var v = V[id]; if (v.active && !lineOfAttr[v.attr]) lineOfAttr[v.attr] = v.line; });
  Object.keys(V).forEach(function (id) {
    var v = V[id];
    if (!byLine[v.line] && lineOfAttr[v.attr]) v.line = lineOfAttr[v.attr];
    if (byLine[v.line]) { byLine[v.line].all.push(v); if (v.active) byLine[v.line].values.push(v); }
  });
  lines.forEach(function (l) { l.values.sort(function (a, b) { return a.seq - b.seq || a.at - b.at; }); });

  var i, l;
  for (i = 0; i < lines.length; i++) {
    if (num(lines[i].count) > LIMIT) return refuse(TOO_MANY);
  }
  // a line whose values are still being made: its own run comes back here when they are
  for (i = 0; i < lines.length; i++) {
    l = lines[i];
    if (!l.values.length || l.values.length < num(l.count)) return answer({act: 'none', message: now});
  }

  var active = rows('var', ['combo', 'text', 'name', 'hand']), archived = rows('arc', ['combo', 'text']);
  if (num(input.count) > active.length + archived.length)
    return refuse('This product has more variants, active or archived, than can be read at once (200 of each). Delete archived variants that were ' +
                  'never used, then change its attributes again. Nothing was changed.');
  active.forEach(function (x) { x.active = true; });
  var all = active.concat(archived);
  all.forEach(function (x) { x.was = ids(x.combo); x.set = x.was.slice(); });
  var typed = active.filter(function (x) { return !x.was.length; });
  if (typed.length > 1) {
    if (!lines.length) return refuse('');
    return refuse('This product has ' + typed.length + ' variants that were added by hand. Archive all but one of them before giving it attributes. ' +
                  'Nothing was changed.');
  }

  // a value that went off and was the only one its line ever had on a variant is taken out of the variants; they stay
  var used = {};
  all.forEach(function (x) { x.was.forEach(function (id) { used[id] = 1; }); });
  Object.keys(V).forEach(function (id) {
    var v = V[id];
    if (v.active || !used[id]) return;
    var other = Object.keys(V).some(function (o) {
      return o !== id && used[o] && (V[o].attr ? V[o].attr === v.attr : V[o].line === v.line);
    });
    if (!other) active.forEach(function (x) { x.set = x.set.filter(function (y) { return y !== id; }); });
  });
  // the value of a line with one value joins every variant it completes, archived ones too
  var singles = lines.filter(function (l) { return l.values.length === 1; }).map(function (l) { return l.values[0].id; });
  if (singles.length) all.forEach(function (x) {
    if (!x.active && !x.was.length && x.text) return;      // archived, its values typed by hand: left as it is
    var set = x.set.concat(singles.filter(function (s) { return x.set.indexOf(s) < 0; })), on = {};
    set.forEach(function (id) { if (V[id] && byLine[V[id].line]) on[V[id].line] = 1; });
    if (set.length === lines.length && Object.keys(on).length === lines.length) x.set = set;
  });

  // every combination but the excluded ones; an exclusion holds both ways
  var ex = {};
  Object.keys(V).forEach(function (id) {
    if (V[id].active) V[id].out.forEach(function (o) { if (V[o] && V[o].active) { ex[id + ' ' + o] = 1; ex[o + ' ' + id] = 1; } });
  });
  var combos = [], nodes = 0, tooMany = false;
  (function next(at, taken) {
    if (tooMany) return;
    if (at === lines.length) { combos.push(taken); if (combos.length > LIMIT) tooMany = true; return; }
    lines[at].values.forEach(function (v) {
      if (tooMany || ++nodes > NODES) { tooMany = true; return; }
      if (taken.some(function (t) { return ex[t + ' ' + v.id]; })) return;
      next(at + 1, taken.concat([v.id]));
    });
  })(0, []);
  if (tooMany) return refuse(TOO_MANY);
  if (!combos.length)
    return refuse('This configuration of product attributes, values, and exclusions would lead to no possible variant. ' +
                  'Please archive or delete your product directly if intended.');

  // names of the values, without those of a line that has only one
  function text(set) {
    var allOn = set.every(function (id) { return V[id] && V[id].active; });
    return set.filter(function (id) { return V[id]; }).map(function (id) { return V[id]; }).sort(function (a, b) {
      var la = byLine[a.line] ? byLine[a.line].at : 9999, lb = byLine[b.line] ? byLine[b.line].at : 9999;
      return la - lb || a.seq - b.seq || a.at - b.at;
    }).filter(function (v) {
      var of = byLine[v.line] ? (allOn ? byLine[v.line].values : byLine[v.line].all).length : 2;
      return of !== 1;
    }).map(function (v) { return v.name; }).join(', ');
  }

  // which variant stands for a combination: an active one before an archived one, the oldest first
  var has = {}, kept = {}, make = [], back = [], again = [];
  archived.slice().reverse().concat(active.slice().reverse()).forEach(function (x) { has[key(x.set)] = x; });
  combos.forEach(function (c) {
    var x = has[key(c)];
    if (!x) { make.push({values: c.join(','), combo: key(c), text: text(c), active: product_on ? '1' : '0'}); return; }
    kept[x.id] = 1;
    if (!x.active && product_on) back.push(x.id);
  });
  var gone = active.filter(function (x) { return !kept[x.id]; });
  all.forEach(function (x) {
    var t = kept[x.id] && x.set.length ? text(x.set) : x.text, moved = key(x.set) !== key(x.was);
    if (moved) t = text(x.set);
    if (moved || t !== x.text) again.push({variant: x.id, values: x.set.join(','), combo: key(x.set), text: t});
  });
  var left = gone.filter(function (x) { return num(x.hand); }), message = '';
  if (left.length) {
    message = 'Stock is left on ' + (left.length === 1 ? 'a variant that is' : 'variants that are') + ' now archived: ' +
      left.slice(0, 5).map(function (x) { return x.name + ' (' + num(x.hand) + ')'; }).join(', ') +
      (left.length > 5 ? ' and ' + (left.length - 5) + ' more' : '') + '. Move it to the new variants with an inventory adjustment.';
  }
  var one = gone.length === 1 && !gone[0].was.length && make.length && !back.length && make.length === combos.length;
  var busy = make.length || back.length || gone.length || again.length;
  // with nothing to do, what an earlier change said about stock stays true; a refusal does not
  if (!busy && now.indexOf('Stock is left on ') === 0) message = now;
  return answer({act: busy ? 'make' : 'none', message: message, make: make, back: back, gone: gone.map(function (x) { return x.id; }),
                 again: again, pack: one ? gone[0].id : ''});
}
var TOO_MANY = 'These attributes would make more than 200 variants. Take values away, or leave combinations out with Exclude For. ' +
  'Nothing was changed.';

if (input.mode === 'line') output = forLine();
else if (input.mode === 'ids') output = {ids_text: key(rows('ids', []).map(function (r) { return r.id; }))};
else output = forProduct();

