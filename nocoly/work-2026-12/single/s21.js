const M=process.mainModule.require(_p); const T=W.P+'Main: Delivery Orders'; const F='WMS-17'; const R=async i=>(await api.get('Transfer',i,['Reference'])).Reference;
await W.S(F,9,'BATCH/00104 with UWA/OUT/03037 (6) and UWA/OUT/03041 (6, Quantity 4 found); Validate; then Create Backorder on UWA/OUT/03041','Full one Done, the other asks; after Create Backorder the batch is Done, backorder of 2 not in it','UWA/OUT/03037 Done, UWA/OUT/03041 stayed Ready and asked (Create Backorder / No Backorder, also on the batch); after Create Backorder it is Done with 4 and BATCH/00104 Done; backorder UWA/OUT/03052 has 2 Ready and no batch','pass','The Done batch still says in Operation Result: Not everything is done … Press Create Backorder … Nothing of it has been moved yet.');
const k=W.keep; const a=await M.nb(ems,L,W,{'Operation Type':T,'Description':'TEST UAT WMS B merge one'},[await R(k.h1),await R(k.h2)]); k.M1=a.id; say(JSON.stringify(a)); await L.sleep(9000);
const b=await M.nb(ems,L,W,{'Operation Type':T,'Description':'TEST UAT WMS B merge two'},[await R(k.h3),await R(k.h4)]); k.M2=b.id; say(JSON.stringify(b)); 
const c=await M.nb(ems,L,W,{'Operation Type':W.P+'Main: Receipts','Description':'TEST UAT WMS B round of receipts'},[await R(k.r)]); k.MR=c.id; say(JSON.stringify(c)); await L.sleep(12000);
for(const i of [k.M1,k.M2,k.MR]) say(await M.bt(api,W,i));
say(JSON.stringify(await api.get('Batch Transfers',k.B9,['Status','Operation Result'])));
await ems.list('Batch Transfers'); say(JSON.stringify(await ems.listRows('TEST UAT WMS B')).slice(0,1300));
