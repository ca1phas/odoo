const M=process.mainModule.require(_p); const T=W.P+'Main: Delivery Orders';
const e=await W.out('B WMS-17 e','', 'B Hinge',3,'Waiting'); W.keep.e=e.id; say(await W.tt(e.id));
const dr=(await api.get('Transfer',W.keep.d,['Reference'])).Reference;
const b=await M.nb(ems,L,W,{'Operation Type':T,'Description':'TEST UAT WMS B ready and waiting'},[dr,e.ref]); W.keep.B8=b.id; say(JSON.stringify(b)); await L.sleep(12000);
say(await M.bgo(ems,api,L,W,b.id,'Confirm','In Progress'));
say(await M.bgo(ems,api,L,W,b.id,'Validate','')); await api.wait('Transfer',W.keep.d,'Status','Done',45); await L.sleep(8000);
say(await M.bt(api,W,b.id), await W.tt(W.keep.d), await W.tt(e.id), await W.st(W.P+'B Bracket')); say(await M.bgo.length, (await api.get('Batch Transfers',b.id,['Operation Result']))['Operation Result']);
