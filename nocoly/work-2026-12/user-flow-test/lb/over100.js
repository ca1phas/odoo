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
var stock = list(input.onhand), kinds = list(input.tracking), lots = list(input.lot), names = list(input.name), counts = list(input.quantity), words = '';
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

  } else if (serial && Number(txt(stock[i]).replace(/,/g, '')) > 0) {   // 25 Dec 2026: one number is one unit, a second one cannot be made
    words = 'serial number ' + (bare(names[i]) || bare(lots[i])) + ' is in stock already, and a serial number can be made only once';
  }
}
var own = kindOf(input.own), wanted = Number(txt(input.wanted).replace(/,/g, '')) || 0;
// 26 Dec 2026: a list hands over its first 100 lines only; from there on the two steps before have counted the whole transfer.
if (n >= 100) {
  var bareOnes = Number(txt(input.bare).replace(/,/g, '')) || 0;
  named = (Number(txt(input.units).replace(/,/g, '')) || 0) - bareOnes;
  if (!words && own && bareOnes > 0) {
    words = own === 'serial' ? 'its product goes by unique serial number, and a line of its Finished Products Transfer has none yet'
      : 'its product goes by lot, and its Finished Products Transfer names no lot yet for ' + bareOnes;
  }
}
if (!words && own && named + 0.0001 < wanted) {
  words = own === 'serial' ? 'its product goes by unique serial number, and its Finished Products Transfer has ' + named + ' of ' + wanted
    : 'its product goes by lot, and its Finished Products Transfer names one for ' + named + ' of ' + wanted;
}
output = { ok: words ? '0' : '1', words: words };
