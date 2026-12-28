function list(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  try { var j = JSON.parse(s); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; }
  catch (e) { return s.split(','); }
}
function text(v) {
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  return s === 'null' || s === 'undefined' ? '' : s;
}
function both(items) {
  return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
}
// What the presser is told after Confirm ran over each selected document (batchbuttons.py; the reasons since
// 6 Dec 2026, ledger.py). A document left in draft was refused, and its "Why it was not confirmed" says why in Odoo's
// words; so was one pressed again once posted or cancelled ("The entry … must be in draft."). A posted one that holds
// any other reason was confirmed but its journal items were not written.
var states = list(input.states), who = list(input.customers), numbers = list(input.numbers), why = list(input.why);
var refused = [], unbooked = [], AGAIN = /^The entry .* must be in draft\.$/;
for (var i = 0; i < states.length; i++) {
  var reason = text(why[i]);
  if (text(states[i]) === 'Draft' || AGAIN.test(reason)) {
    refused.push({who: text(who[i]), reason: reason || 'It is still in draft.'});
  } else if (reason) unbooked.push({number: text(numbers[i]), reason: reason});
}
function flat(s) { return s.replace(/\s*\n\s*/g, ' '); }
// Past a hundred (selection.py): of all the records selected, those with something to tell were read, a hundred at most.
var all = Math.round(parseFloat(text(input.chosen) || '0')), say = [];
if (refused.length) {
  say.push((states.length >= 100 ? 'At least ' : '') + refused.length + ' of the ' + all + ' documents selected ' +
           (refused.length > 1 ? 'were' : 'was') + ' not confirmed:');
  for (var r = 0; r < refused.length; r++) say.push('· ' + (refused[r].who || 'No Customer / Vendor') + ': ' + flat(refused[r].reason));
}
if (unbooked.length) {
  say.push(unbooked.length + (unbooked.length > 1 ? ' documents were confirmed, but their'
                                                  : ' document was confirmed, but its') + ' journal items were not written:');
  for (var u = 0; u < unbooked.length; u++) say.push('· ' + unbooked[u].number + ': ' + flat(unbooked[u].reason));
}
output = {say: say.length ? say.join('\n') : 'All ' + all + ' documents selected were confirmed.'};
