// The words of the reminder. A meeting (its type says so) is named with its day and hour, its customer or document, its place and its link; anything else is due today.
function dmy(s) { var m = /(\d{4})-(\d\d?)-(\d\d?)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?/.exec(String(s === undefined || s === null ? '' : s)); if (!m) return ''; var h = Number(m[4]); return ('0' + m[3]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[1] + (m[4] ? ' ' + ('0' + (h % 12 || 12)).slice(-2) + ':' + m[5] + ':' + (m[6] || '00') + (h < 12 ? ' AM' : ' PM') : ''); }
function text(v) { return String(v === undefined || v === null ? '' : v).trim(); }
function ticked(v) { v = text(v); return parseFloat(v) === 1 || v === 'true'; }
var about = text(input.about), doc = text(input.doc), start = text(input.start), words;
if (ticked(input.kind) && start) {
  words = 'Your meeting: ' + about + ', ' + (ticked(input.allday) ? dmy(start.slice(0, 10)) + ', all day' : dmy(start)) + '.'
    + (doc ? ' ' + doc + '.' : '') + (text(input.place) ? ' Place: ' + text(input.place) + '.' : '') + (text(input.link) ? ' ' + text(input.link) : '');
} else words = 'An activity is due today: ' + about + '. ' + doc;
output = { text: words };
