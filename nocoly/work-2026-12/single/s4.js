const M=process.mainModule.require(_p); const B=W.keep.B; const T=W.P+'Main: Delivery Orders';
say(await M.bgo(ems,api,L,W,B,'Confirm','In Progress'));
await api.wait('Transfer',W.keep.c,'Status','Ready',40); const b1=await M.bt(api,W,B); say(b1); const bb=await M.bb(ems,B); say(bb);
await ems.shot('b101');
const e=await M.nb(ems,L,W,{'Operation Type':T,'Description':'TEST UAT WMS B empty round'}); W.keep.E=e.id; say(JSON.stringify(e)); await L.sleep(8000);
say(await M.bgo(ems,api,L,W,e.id,'Confirm','')); await L.sleep(9000); say(JSON.stringify(await api.get('Batch Transfers',e.id,['Status','Operation Result'])));
say(await M.notices(ems,L,'not confirmed').catch(e=>e.message));
