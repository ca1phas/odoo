const nap=ms=>new Promise(r=>setTimeout(r,ms));
await ems.list('Orders','Quotations & Orders');await nap(15000);
await ems.startNew('Orders');const fc=()=>ems.fill({'Customer':'TEST UAT SALES Buyer'});await fc().catch(async()=>{await nap(3000);await fc();});await ems.fill({'Customer Reference':'UAT G4 price list','Journal':'TEST UAT SALES Invoices','Pricelist':'TEST UAT SALES Dealer prices'});
await ems.addRow('Order Lines',{'Product':'TEST UAT SALES Desk','Quantity':1});
await ems.addRow('Order Lines',{'Display Type':'Section','Description':'Extras','Optional Line':'on'});
await ems.addRow('Order Lines',{'Product':'TEST UAT SALES Chair','Quantity':2});
await ems.addRow('Order Lines',{'Product':'TEST UAT SALES Desk set','Quantity':1,'Combo Choices':['TEST UAT SALES Lamp (Brass)']});
const r=await ems.submit();log(JSON.stringify(r).slice(0,300));
