// Incoming date - work it out
// Incoming date of the balance the stock goes to, as Odoo 19 (stock.quant._update_available_quantity): the oldest
// incoming date of the stock already there (when some is left) and of the stock arriving. Stock taken from an internal
// location brings its own incoming date; stock from outside (vendor, customer, inventory loss) arrives now.
function txt(v){v=v==null?'':String(v).trim();return (v==='null'||v==='[]')?'':v;}
var dq=Number(txt(input.dqty)||0), dd=txt(input.ddate), sd=txt(input.sdate), su=txt(input.susage);
var internal=/internal|0dd190ef|transit|c9ff054a/i.test(su); // goods on their way between our warehouses keep their date too
var incoming=(internal&&sd)?sd:'';
var mode;
if(dq>1e-9&&dd){mode=(incoming&&incoming<dd)?'source':'keep';}
else{mode=incoming?'source':'now';}
output={mode:mode};
// INPUTS [{"name": "dqty", "value": "$6ac5aa67c95312eaa167c274-6ac323b70e590eb436fe2e28$", "type": null, "nodeId": ""}, {"name": "ddate", "value": "$6ac5aa67c95312eaa167c274-6b24f9fa60452c88e552fa60$", "type": null, "nodeId": ""}, {"name": "sdate", "value": "$6ac5aa62acc2cad9b03416ca-6b24f9fa60452c88e552fa60$", "type": null, "nodeId": ""}, {"name": "susage", "value": "$6ac5aa58c95312eaa167be64-6ac322a50e590eb436fe2d70$", "type": null, "nodeId": ""}]