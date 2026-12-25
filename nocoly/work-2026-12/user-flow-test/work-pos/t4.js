const r=await mk('POS Orders',{'Session':'POS/2026/00098'}); log(r.ok,r.rowId,r.errors,r.messages);
await ems.open('POS Orders', r.rowId); log(await ems.buttons());
log(await ems.addRow('POS Order Lines',{'Product':'TEST UAT POS Tea','Quantity':1}).catch(e=>'ERR '+e.message.slice(0,300))); await sleep(6000);
await ems.addRow('POS Payments',{'Payment Method':'TEST UAT POS Card','Amount':2}).then(log,e=>log('ERR '+e.message.slice(0,300))); await sleep(5000);
log(await api.get('POS Orders',r.rowId,['Order Reference','Status','Total','Amount Paid','Balance Due','Session']), await api.related('POS Orders',r.rowId,'POS Payments',['Payment Reference','Amount','Payment Method']));
