// Do the components of this bill lead back to its own product? data: {B: {bill: {n name, t product, v variant, l lines [variant, …]}}, V: {variant: {b bill}}}
var d = {}, said = '';
try { d = JSON.parse(String(input.data || '')) || {}; } catch (e) { d = {}; }
var B = d.B || {}, V = d.V || {}, done = {};
var m = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/.exec(String(input.root || '')), root = m ? m[0] : '';
function same(x) { var a = B[root], b = B[x]; return x === root || (!!a.t && a.t === b.t && (!a.v || !b.v || a.v === b.v)); }
function walk(b, path) {
  if (said || !B[b] || done[b]) return;
  if (path.length && same(b)) { said = path.concat([b]).map(function (x) { return B[x].n; }).join(' > '); return; }
  if (path.length) done[b] = 1;
  (B[b].l || []).forEach(function (l) { var v = V[l[0]]; if (v && v.b) walk(v.b, path.concat([b])); });
}
if (root && B[root]) walk(root, []);
output = {said: said};