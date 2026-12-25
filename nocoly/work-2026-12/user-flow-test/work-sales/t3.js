await recr('S00793').catch(async e=>{log(e.message.slice(0,80));await nap(3000);await recr('S00793');});
const r=await ems.submit(); log(r.ok,r.errors,r.rowId); await nap(15000);
for(const l of await api.related('Orders',r.rowId,'Order Lines',['Display Type','Product','Quantity']))log(Object.values(l).join(' | ')); log(await api.get('Orders',r.rowId,['Number','Total','Quotation Template','Customer Reference','Quotation/Order Date']));
