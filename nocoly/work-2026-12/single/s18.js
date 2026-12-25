const M=process.mainModule.require(_p); const T=W.P+'Main: Delivery Orders'; const f=W.keep.f,g=W.keep.g;
const R=async i=>(await api.get('Transfer',i,['Reference'])).Reference;
say(await W.q(g,[4])); say(await W.tt(g));
const b=await M.nb(ems,L,W,{'Operation Type':T,'Description':'TEST UAT WMS B two short'},[await R(f),await R(g)]); W.keep.B9=b.id; say(JSON.stringify(b)); await L.sleep(12000);
say(await M.bgo(ems,api,L,W,b.id,'Confirm','In Progress')); await L.sleep(3000);
say(await M.bgo(ems,api,L,W,b.id,'Validate','')); await L.sleep(30000);
say(await M.bt(api,W,b.id)); say((await api.get('Batch Transfers',b.id,['Operation Result']))['Operation Result']); say('batch buttons: '+await M.bb(ems,b.id)); say(await W.tt(f)); say(await W.tt(g)); await ems.open('Transfer',g); say('transfer buttons: '+(await ems.buttons()).map(x=>x.name).join(', '));
