// Converted

var result={valid:0,quantity:0,demand_line:0,error:'Unit or quantity is invalid.'};
var q=Number(input.quantity),d=Number(input.demand),f=Number(input.factor),m=Number(input.move_factor);
if (input.quantity!=='' && isFinite(q) && q>=0 && isFinite(d) && d>=0 && isFinite(f) && f>0 && isFinite(m) && m>0) {
 result.valid=1;result.quantity=q*f/m;result.demand_line=d*m/f;result.error='OK';
}
output=result;

// INPUTS [{"name": "quantity", "value": "$6b102ec37550ca82e6b8962f-qty$", "type": null, "nodeId": ""}, {"name": "demand", "value": "$6ac5aa52acc2cad9b03414d1-6ac322a60e590eb436fe2d92$", "type": null, "nodeId": ""}, {"name": "factor", "value": "$6ac5aa57c95312eaa167be25-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "move_factor", "value": "$6ac5b71ff43c1c6efbf3e8d0-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}]