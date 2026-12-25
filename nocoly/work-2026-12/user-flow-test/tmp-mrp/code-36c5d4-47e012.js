// Buy - check
// Buy rule (Odoo stock.rule._run_buy): the same checks as a pull Order. The Vendor on the reordering rule and the Buy rule's
// Operation Type are checked by the branch after this step (relations cannot be code inputs here: P84).
function parsed(v){if(typeof v==='string'&&/^[\[{]/.test(v.trim())){try{return JSON.parse(v);}catch(e){return v;}}return v;}
function one(v){v=parsed(v);if(Array.isArray(v))return v.length===1?one(v[0]):'';if(v&&typeof v==='object')return one(v.sid||v.rowid||v.id||v.key||v.value||'');return v===null||v===undefined?'':String(v).trim();}
function key(v){v=parsed(v);if(Array.isArray(v))return v.length===1?key(v[0]):'';if(v&&typeof v==='object')return String(v.key||v.value||'');return one(v);}
function total(v){var s=one(v);return s===''?0:Number(s);}
function enabled(v){var s=one(v);return s!==''&&(Number(s)===1||s.toLowerCase()==='true');}
function isOption(v,id,label){var k=key(v);return k===id||k===label;}
var r={ok:'0',error:''},q=Number(one(input.qty));
if(!isOption(input.trigger,'8f22214f-bd8b-42bd-b03e-9bf04350a92a','Manual')&&!isOption(input.trigger,'75a66a34-f4a3-4925-8db1-e93eb312a6f8','Auto'))r.error='Set the rule Trigger to Manual or Auto before ordering.';
else if(!isFinite(q)||q<=0)r.error='Order requires a positive To Order quantity after Refresh Replenishment.';
else if(total(input.ruleCount)!==1)r.error='Order needs exactly one matching Stock Rule. Missing or duplicate rules are rejected.';
else if(!enabled(input.routeActive)||!enabled(input.ruleActive))r.error='The selected Route and Stock Rule must be Active.';
else r.ok='1';
output=r;

// INPUTS [{"name": "qty", "value": "$6ac5be4aacc2cad9b036cf03-toOrder$", "type": null, "nodeId": ""}, {"name": "trigger", "value": "$6ac5be31acc2cad9b036c967-6ac32516896787ba36304a83$", "type": null, "nodeId": ""}, {"name": "ruleCount", "value": "$6ac5be515fa8a0f29674deab-number_fx_id$", "type": null, "nodeId": ""}, {"name": "routeActive", "value": "$6ac5e708f43c1c6efbf79e1f-6ac3222f0e590eb436fe2ced$", "type": null, "nodeId": ""}, {"name": "ruleActive", "value": "$6ac5be52c95312eaa172337d-6ac3240991143e1169ecc11d$", "type": null, "nodeId": ""}]