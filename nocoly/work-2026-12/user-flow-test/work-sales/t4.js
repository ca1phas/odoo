const FL=['Sequence','Display Type','Product','Description','Quantity','Unit Price',"Customer's Copy",'Down payment'];
const LL=async(I)=>{for(const l of await api.related('Orders',I,'Order Lines',FL)){delete l._rowid;log('   '+Object.values(l).join(' | '));}};
await recr('S00695').catch(async e=>{log(e.message.slice(0,80));await nap(3000);await recr('S00695');});
await ems.fill({'Customer Reference':'TEST UAT SALES recreate dp 2'});
const r=await ems.submit(); log(r.ok,r.errors,r.rowId); globalThis.R2=r.rowId; await nap(3000); await LL(R2); await nap(30000); log('after 25 s'); await LL(R2);
log(await api.get('Orders',R2,['Number','Status','Quotation/Order Date','Expiration','Customer Reference','Untaxed Amount','Tax','Total','Journal']));
