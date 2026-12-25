// Leads: the tags of two opportunities together, each once.
function list(v) { if (typeof v === 'string') { v = v.trim(); if (!v) return []; try { v = JSON.parse(v); } catch (e) { v = v.split(','); } } return Object.prototype.toString.call(v) === '[object Array]' ? v : (v ? [v] : []); }
var out = [], both = list(input.mine).concat(list(input.theirs));
for (var i = 0; i < both.length; i++) { var id = String(both[i] || '').trim(); if (id && out.indexOf(id) < 0) out.push(id); }
output = {ids: out.join(',')};
