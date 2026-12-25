const oid=async id=>(await api.related('Repair Orders',id,'Sales Order',['Order Number','Total','Untaxed Amount','Status']))[0];
const v={'Customer':'TEST QA Customer','Product to Repair':P+'Espresso machine'};
await ems.cancelNew().catch(()=>{});await ems.startNew('Repair Orders'); await ems.fill(v);
await ems.addRow('Parts',{'Product':'Water pump','Demand':1}).catch(async e=>{log('parts',String(e).slice(0,400));});
await ems.addRow('Services',{'Service':P+'Repair labour','Quantity':1}).catch(e=>log('svc',String(e).slice(0,400)));
const r=await ems.submit(); log(JSON.stringify(r).slice(0,300));
