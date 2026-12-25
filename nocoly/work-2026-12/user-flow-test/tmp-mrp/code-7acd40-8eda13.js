// Delivery first leg
var p = String(input.pick || '').trim(); var d = String(input.delivery || '').trim();
output = { type_id: p || d, multi_step: p ? '1' : '0' };
// INPUTS [{"name": "pick", "value": "$6b2aa8f5ffa867db917aceba-rowid$", "type": null, "nodeId": ""}, {"name": "delivery", "value": "$6b2aa8f5becccd95cf8ed97e-rowid$", "type": null, "nodeId": ""}]