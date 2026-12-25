await ems.open('Orders','818d6c98-fb55-4a76-9b8c-d5781bcb7f3a','Quotations & Orders'); 
log(await P.notices('S00865',5));
await ems.startNew('Orders','My Quotations'); await ems.fill({'Customer':'TEST QA Customer'}); await ems.addRow('Order Lines',{'Product':'TEST UAT WMS Q Fork','Quantity':4}); const r=await ems.submit(); log('ID',r.rowId,r.errors);
if(r.rowId){await ems.open('Orders',r.rowId,'My Quotations'); log((await ems.press('Confirm',{confirm:true})).messages);}
