// Which component is short?
// Why the components of a manufacturing order were not used up: each one that is short, with what is needed and what is there for it.
// name, unit, needed, there: one entry an operation of the components transfer; said: what the transfer itself says when nothing is short.
function txt(v) { return v == null ? '' : String(v).trim(); }
function list(v) {
  if (Array.isArray(v)) return v.map(function (x) { return Array.isArray(x) ? txt(x[0]) : txt(x); });
  var s = txt(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { return list(JSON.parse(s)); } catch (e) { } }
  return [s];
}
function num(v) { return Number(txt(v).replace(/,/g, '')) || 0; }
function show(x) { return String(Math.round(x * 1000) / 1000); }
var names = list(input.name), units = list(input.unit), needed = list(input.needed), there = list(input.there), all = {}, order = [];
for (var i = 0; i < needed.length; i++) {                                     // the same component on two lines is one component
  var key = txt(names[i]) + '|' + txt(units[i]);
  if (!all[key]) { all[key] = { name: txt(names[i]) || 'A component', unit: txt(units[i]), needed: 0, there: 0 }; order.push(key); }
  all[key].needed += num(needed[i]); all[key].there += num(there[i]);
}
var short = order.map(function (k) { return all[k]; }).filter(function (x) { return x.needed - x.there > 0.0001; });
var lines = short.slice(0, 10).map(function (x) { return x.name + ': ' + show(x.needed) + (x.unit ? ' ' + x.unit : '') + ' needed, ' + show(x.there) + ' available'; });
if (short.length > 10) lines.push('and ' + (short.length - 10) + ' more');
var said = txt(input.said).replace(/^ok\.?$/i, '');
output = { why: lines.length ? 'not enough of its components is available. ' + lines.join('; ') + '. Get the missing goods in and reserve them, or produce less, then try again.'
  : 'its components could not be used up from stock.' + (said ? ' ' + said : ' Open its components transfer to see why.') };

// INPUTS [{"name": "name", "value": "$6b2c347de4b29d3f7dd3cb96-6b29f80bee32e0febcefadb6$", "type": null, "nodeId": ""}, {"name": "unit", "value": "$6b2c347de4b29d3f7dd3cb96-6ac559ce6f62fbbb4fe7185b$", "type": null, "nodeId": ""}, {"name": "needed", "value": "$6b2c347de4b29d3f7dd3cb96-6ac322a60e590eb436fe2d92$", "type": null, "nodeId": ""}, {"name": "there", "value": "$6b2c347de4b29d3f7dd3cb96-6ac322a60e590eb436fe2d93$", "type": null, "nodeId": ""}, {"name": "said", "value": "$6b200ea17550ca82e61f3c6f-6ac5a7e30e590eb436fe6264$", "type": null, "nodeId": ""}]