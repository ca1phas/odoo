const SEEN='6b2e11fc3c113f1770642e5e'; const F=['Product','Quantity','Unit Price','Discount','Subtotal','Priced key',SEEN];
const nap=ms=>new Promise(r=>setTimeout(r,ms));
try{await ems.cancelNew();}catch(e){}
try{await ems.startNew('Orders','Quotations & Orders');}catch(e){await nap(4000);await ems.startNew('Orders','Quotations & Orders');} await nap(1500);
await ems.fill({'Customer':'TEST UAT SALES Buyer','Customer Reference':'TEST UAT SALES disc'});
await ems.addRow('Order Lines',{'Product':'TEST UAT SALES Desk','Quantity':2,'Discount':15});
await ems.addRow('Order Lines',{'Product':'TEST UAT SALES Chair','Quantity':1});
const r=await ems.submit(); log(r.ok,r.rowId,r.errors); await nap(14000);
log(JSON.stringify(await api.related('Orders',r.rowId,'Order Lines',F)));
