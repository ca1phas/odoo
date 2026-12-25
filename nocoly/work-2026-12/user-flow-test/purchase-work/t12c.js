await ems.startNew('Orders','My Quotations'); await P.fill({'Customer':'TEST QA Customer'}); await ems.addRow('Order Lines',{'Product':'TEST UAT WMS Q Fork','Quantity':4}); const r=await ems.submit(); log('ID',r.rowId,r.errors);
if(r.rowId){await P.keep('so12',r.rowId);await ems.open('Orders',r.rowId,'My Quotations'); log((await ems.press('Confirm',{confirm:true})).messages);}
