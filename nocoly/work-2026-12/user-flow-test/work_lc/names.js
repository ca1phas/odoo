// Attribute values that came in without their attribute: the last one of a file speaks for all of them, so whoever made them gets one notice.
// In:  me, made (this value: its record id and time); ids, names, times (the newest archived values without an attribute of the same person, newest first).
// Out: mine '1' when this value is the last one of its file; text (the notice).
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var a = JSON.parse(String(v)); return Array.isArray(a) ? a : [String(v)]; } catch (e) { return String(v).split(','); }
}
function at(v) { var m = /(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?/.exec(String(v)); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : 0; }
var ids = list(input.ids), names = list(input.names), times = list(input.times), t = at(input.made), who = [];
ids.forEach(function (x, i) { if (Math.abs(at(times[i]) - t) <= 60000) who.push(String(names[i] || '(No name)')); });     // made within a minute of each other: one file
who.reverse();
var n = who.length, one = n < 2, shown = who.slice(0, 10).join(', ') + (n > 10 ? ' and ' + (n - 10) + (ids.length > 99 ? ' or more' : '') + ' others' : '');
output = {
  mine: n && String(ids[0]) === String(input.me) ? '1' : '0',
  text: (one ? 'The attribute value ' + shown + ' came in without its attribute, so no product can use it. It has been archived. To use it, import'
             : n + ' attribute values came in without their attribute, so no product can use them: ' + shown + '. They have been archived. To use them, import') +
        ' the file again with a column Attribute, or open ' + (one ? 'the value' : 'each value') + ' in the view Archived of Attribute Values, choose its Attribute, save, and press Unarchive.'
};
