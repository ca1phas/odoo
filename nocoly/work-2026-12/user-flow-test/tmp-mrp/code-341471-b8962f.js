// Posting - quantity to post
// The quantity a line posts. As in Odoo 19: what stands on the line; when something is picked, only what is picked (stock.picking._pre_action_done_hook).
// A line that the reservation filled posts no more than what is reserved; a quantity somebody typed is posted as typed, the stock may then go below zero.
function txt(v){return v==null?'':String(v).trim();}
function on(v){var s=txt(v).toLowerCase();if(s==='true')return true;var n=Number(s);return s!==''&&isFinite(n)&&n!==0;}
function num(v){var s=txt(v);return s===''?NaN:Number(s);}
var q=num(input.quantity), out=txt(input.quantity), capped=0, reason='as entered';
var status=txt(input.status).toLowerCase(), usage=txt(input.usage).toLowerCase();
var draft=status.indexOf('01878e19-ec41-4511-b49b-bf31d9017a00')>=0||status.indexOf('draft')>=0;
// Allocation reserves only from Internal and Transit locations; other sources need no reservation (Odoo bypasses it).
var reserves=usage.indexOf('0dd190ef-13b5-416f-8ef0-cb9345fcdb6c')>=0||usage.indexOf('c9ff054a-02b0-428f-8409-0c7c7cbc0cb5')>=0||usage.indexOf('internal')>=0||usage.indexOf('transit')>=0;
var picked=on(input.line_picked)||on(input.move_picked);
var f=num(input.factor),b=num(input.base);f=isFinite(f)&&f>0&&isFinite(b)&&b>0?f/b:1;
var planned=num(input.planned),typed=on(input.hand)||(isFinite(planned)&&Math.abs(q*f-planned)>0.000001);
if(!isFinite(q)||q<0){reason='left to the unit and quantity checks';}
else if(on(input.only_picked)&&!picked){if(q>0){out='0';capped=1;}reason='not picked, others are';}
else if(draft){reason='draft transfer';}
else if(!reserves){reason='no reservation needed';}
else if(picked){reason='picked';}
else if(typed){reason='typed by hand';}
else{
 var r=num(input.reserved);if(!isFinite(r)||r<0)r=0;
 // Reservation Base Quantity is in the product unit: base = quantity * line factor / base factor.
 var rq=Math.round(r/f*1000000000000)/1000000000000;
 if(rq<q-0.000000001){out=String(rq);capped=1;reason='reserved part only';}else{reason='reserved';}
}
output={qty:out,capped:capped,reason:reason};

// INPUTS [{"name": "quantity", "value": "$6ac5aa4facc2cad9b0341473-6ac3239c0e590eb436fe2de4$", "type": null, "nodeId": ""}, {"name": "line_picked", "value": "$6ac5aa4facc2cad9b0341473-6ac3239c0e590eb436fe2de8$", "type": null, "nodeId": ""}, {"name": "move_picked", "value": "$6ac5aa52acc2cad9b03414d1-6ac322a60e590eb436fe2d9b$", "type": null, "nodeId": ""}, {"name": "status", "value": "$6ac5aa51a7d67805999c348a-6ac313b75e337edf2bf1ba0a$", "type": null, "nodeId": ""}, {"name": "usage", "value": "$6ac5aa58c95312eaa167be64-6ac322a50e590eb436fe2d70$", "type": null, "nodeId": ""}, {"name": "reserved", "value": "$6ac5aa4facc2cad9b0341473-6ac5a7fa91143e1169ecfa92$", "type": null, "nodeId": ""}, {"name": "factor", "value": "$6ac5aa57c95312eaa167be25-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "base", "value": "$6ac5aa56c95312eaa167bdea-6aa8d19a4a22ad87b728cb79$", "type": null, "nodeId": ""}, {"name": "planned", "value": "$6ac5aa4facc2cad9b0341473-6b2a470560452c88e5558730$", "type": null, "nodeId": ""}, {"name": "hand", "value": "$6ac5aa4facc2cad9b0341473-6b2a470560452c88e5558732$", "type": null, "nodeId": ""}, {"name": "only_picked", "value": "$6ac5aa51a7d67805999c348a-6b2a470860452c88e555873c$", "type": null, "nodeId": ""}]