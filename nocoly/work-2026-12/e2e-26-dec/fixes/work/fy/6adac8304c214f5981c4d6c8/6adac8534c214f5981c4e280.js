function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function list(v) {
  var s = text(v);
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Array.isArray(j)) return j; } catch (e) {} }
  return s.split(',');
}
var ids = list(input.ids), types = list(input.types);
var out = [], exempt = 0;
for (var i = 0; i < ids.length; i++) {
  var id = text(ids[i]);
  if (!id) continue;
  if (out.indexOf(id) < 0) out.push(id);
  if (text(types[i]) === 'Tax exemption (where applicable)') exempt = 1;
}
output = {tax_ids: out.length ? JSON.stringify(out) : '', exempt: String(exempt)};
