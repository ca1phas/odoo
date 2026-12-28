// One message for all lines that could not be moved
function arr(v) { if (Object.prototype.toString.call(v) === '[object Array]') return v; var s = String(v === undefined || v === null ? '' : v).trim(); if (!s) return []; if (s.charAt(0) === '[') { try { return JSON.parse(s); } catch (e) {} } return [s]; }
var r = arr(input.refs), w = arr(input.why), by = {}, out = [];
for (var i = 0; i < r.length; i++) { var k = String(w[i] || ''); if (!k) continue; (by[k] = by[k] || []).push(String(r[i])); }
for (var q in by) out.push(by[q].slice(0, 10).join(', ') + (by[q].length > 10 ? ' and ' + (by[q].length - 10) + ' more' : '') + ': ' + q);
output = { say: out.length ? (String(input.head || 'Not relocated.') + ' ' + out.join(' ')) : '' };
