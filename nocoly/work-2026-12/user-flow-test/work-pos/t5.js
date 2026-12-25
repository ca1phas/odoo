const O='53c5e2e0-4409-4200-bfde-4f133e667230';
await ems.cancelNew().catch(()=>{}); await ems.open('POS Orders', O);
log(await ems.addRow('POS Order Lines',{'Product':'TEST UAT POS Tea','Quantity':1,'Unit Price':4.2}).catch(e=>'ERR '+e.message.slice(0,300))); await sleep(5000); await ems.open('POS Orders', O);
log(await ems.addRow('POS Payments',{'Payment Method':'TEST UAT POS Card','Amount':2}).catch(e=>'ERR '+e.message.slice(0,300))); await sleep(5000);
log(await api.get('POS Orders',O,['Status','Total','Amount Paid','Balance Due']), await api.related('POS Orders',O,'POS Payments',['Payment Reference','Amount','Payment Method','Order Status']));
await ems.list('POS Payments','Unpaid Orders').catch(async()=>{ L.wsMeta('POS Payments').views.push({viewId:'6b2de56f60452c88e55a1c74',name:'Unpaid Orders',viewType:0}); await ems.list('POS Payments','Unpaid Orders');}); await sleep(1500); await ems.shot('fix-unpaid');
