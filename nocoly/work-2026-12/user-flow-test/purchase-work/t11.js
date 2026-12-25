await ems.startNew('Orders','My Quotations'); await ems.fill({'Customer':'TEST QA Customer'});
await ems.addRow('Order Lines',{'Product':'TEST UAT MRP Cabinet','Quantity':2});
const r=await ems.submit(); log(r);
if(r.rowId){ log('ID='+r.rowId);
 await ems.open('Orders',r.rowId,'My Quotations'); log((await ems.buttons()).map(b=>b.name||b)); log(await ems.press('Confirm',{confirm:true})); await ems.shot('b11a');}
