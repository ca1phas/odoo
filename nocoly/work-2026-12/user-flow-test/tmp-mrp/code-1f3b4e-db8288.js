// Can the finished goods come in?
// Before the components of a manufacturing order leave stock: can its finished goods come in? One entry a line of the finished transfer.
// own: how the product made is tracked, wanted: how many are to come in. Before the first Validate the transfer has no line at all.
// tracking: No Tracking / By Lots / By Unique Serial Number (or the keys); lot, name: the lot chosen, or the name typed for a new one.
function txt(v) { return v == null ? '' : String(v).trim(); }
function list(v) {
  if (Array.isArray(v)) return v.map(function (x) { return Array.isArray(x) ? txt(x[0]) : txt(x); });
  var s = txt(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { return list(JSON.parse(s)); } catch (e) { } }
  return [s];
}
function bare(s) { return txt(s).replace(/^\["?|"?\]$/g, ''); }
var LOTS = 'd36d1a50-fe71-4740-bb56-f0cea3a35b7b', SERIAL = '6b007aa7-9beb-499b-a879-34994f220fdf';
var kinds = list(input.tracking), lots = list(input.lot), names = list(input.name), counts = list(input.quantity), words = '';
var n = Math.max(kinds.length, counts.length), named = 0;
function kindOf(v) { var k = bare(list(v)[0]); return k === SERIAL || /serial/i.test(k) ? 'serial' : k === LOTS || /by lots/i.test(k) ? 'lot' : ''; }
for (var i = 0; i < n && !words; i++) {
  var kind = kindOf([kinds[i]]), serial = kind === 'serial';
  if (!kind) continue;
  if (bare(lots[i]) || bare(names[i])) named += Number(counts[i]) || 0;
  if (!bare(lots[i]) && !bare(names[i])) {
    words = serial ? 'its product goes by unique serial number, and a line of its Finished Products Transfer has none yet'
      : 'its product goes by lot, and its Finished Products Transfer names no lot yet';
  } else if (serial && Number(counts[i]) !== 1) {
    words = 'its product goes by unique serial number: each number takes a line of its own with quantity 1 on its Finished Products Transfer';
  }
}
var own = kindOf(input.own), wanted = Number(txt(input.wanted).replace(/,/g, '')) || 0;
if (!words && own && named + 0.0001 < wanted) {
  words = own === 'serial' ? 'its product goes by unique serial number, and its Finished Products Transfer has ' + named + ' of ' + wanted
    : 'its product goes by lot, and its Finished Products Transfer names one for ' + named + ' of ' + wanted;
}
output = { ok: words ? '0' : '1', words: words };

// INPUTS [{"name": "tracking", "value": "$6b2c2c70becccd95cfcc70dd-6b29fb6fbb0a1fd6d9c15d31$", "type": null, "nodeId": ""}, {"name": "lot", "value": "$6b2c2c70becccd95cfcc70dd-6b2a03d1bb0a1fd6d9c16045$", "type": null, "nodeId": ""}, {"name": "name", "value": "$6b2c2c70becccd95cfcc70dd-6ac3239c0e590eb436fe2de9$", "type": null, "nodeId": ""}, {"name": "quantity", "value": "$6b2c2c70becccd95cfcc70dd-6ac3239c0e590eb436fe2de4$", "type": null, "nodeId": ""}, {"name": "own", "value": "$6b2c3008f628c04aa3e00209-6b29fb6d3c113f17705ed1cb$", "type": null, "nodeId": ""}, {"name": "wanted", "value": "$6b200e7b7550ca82e61f3b4a-6b200bba6833155b66a63a3e$", "type": null, "nodeId": ""}]