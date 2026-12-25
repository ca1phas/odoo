// The first leg
// Which rule makes a transfer now: from the rule into the location back along "Trigger Another Rule" to the one that takes from stock
// (Odoo stock.rule._run_pull: make_to_order asks again at the rule's source). The later legs follow by the route's push rules when the goods arrive.
function arr(v) { if (v === undefined || v === null || v === '') return []; if (Array.isArray(v)) return v; try { var j = JSON.parse(v); return Array.isArray(j) ? j : [j]; } catch (e) { return [v]; } }
function txt(v) { if (typeof v === 'string' && /^[\[{]/.test(v.trim())) { try { v = JSON.parse(v); } catch (e) { } } if (Array.isArray(v)) v = v[0]; if (v && typeof v === 'object') v = v.name || v.value || v.sid || v.key || ''; return String(v === undefined || v === null ? '' : v).trim(); }
var id = arr(input.rid), src = arr(input.src), dst = arr(input.dst), met = arr(input.met), act = arr(input.act), R = id.map(function (x, i) { return { id: txt(x), src: txt(src[i]), dst: txt(dst[i]), met: txt(met[i]), act: txt(act[i]) }; });
var start = txt(input.start), cur = null, seen = {}, why = 'none', n;
R.forEach(function (r) { if (r.id === start) cur = r; });
if (start && !cur) cur = { id: start, src: '', dst: '', met: '', act: '' };
while (cur && /^(25a40a3f|Trigger Another Rule)/i.test(cur.met)) {
  seen[cur.id] = 1; n = null;
  for (var i = 0; i < R.length; i++) if (!seen[R[i].id] && cur.src && R[i].dst === cur.src) { n = R[i]; break; }
  if (!n) { why = 'No rule has been found to replenish "' + (txt(input.product) || 'the product') + '" in "' + cur.src + '". Verify the rules of the route.'; break; }
  cur = n;
}
if (why === 'none' && cur && /^(027521cf|Buy|2b94cb1a|Manufacture)/i.test(cur.act)) why = 'The chain of rules ends in a rule that buys or manufactures into "' + cur.dst + '". Give that location a reordering rule of its own.';
output = { rule: cur && why === 'none' ? cur.id : 'none', why: why, last: cur && cur.id === start ? '1' : '0' };

// INPUTS [{"name": "start", "value": "$6ac5be52c95312eaa172337d-rowid$", "type": null, "nodeId": ""}, {"name": "rid", "value": "$6b2bdba4ffa867db9165fa55-rowid$", "type": null, "nodeId": ""}, {"name": "src", "value": "$6b2bdba4ffa867db9165fa55-6ac327670e590eb436fe2fe6$", "type": null, "nodeId": ""}, {"name": "dst", "value": "$6b2bdba4ffa867db9165fa55-6ac327670e590eb436fe2fe4$", "type": null, "nodeId": ""}, {"name": "met", "value": "$6b2bdba4ffa867db9165fa55-6ac3240991143e1169ecc120$", "type": null, "nodeId": ""}, {"name": "act", "value": "$6b2bdba4ffa867db9165fa55-6ac3240991143e1169ecc11e$", "type": null, "nodeId": ""}, {"name": "product", "value": "$6ac5be34acc2cad9b036c9b9-6aa90cd04720c515252bf923$", "type": null, "nodeId": ""}]