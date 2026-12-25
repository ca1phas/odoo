const M=process.mainModule.require(_p);
await ems.list('Batch Transfers');
const r=await M.nb(ems,L,W,{'Operation Type':W.P+'Main: Delivery Orders','Description':'TEST UAT WMS B morning round'},['UWA/OUT/03006','UWA/OUT/03007','UWA/OUT/03008'],true).catch(async e=>{await ems.shot('nb');return e.message.slice(0,300)});
say(JSON.stringify(r)); if(!r.id) return; W.keep.B=r.id;
await L.sleep(20000); say(await M.bt(api,W,r.id));
