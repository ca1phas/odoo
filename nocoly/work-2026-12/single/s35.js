const M=process.mainModule.require(_p); const k=W.keep;
const b=await M.nb(ems,L,W,{'Operation Type':W.P+'Main: Delivery Orders','Description':'TEST UAT WMS B wave of brackets'}); k.WV=b.id; say(JSON.stringify(b)); await L.sleep(4000);
say('empty: '+await M.bgo(ems,api,L,W,b.id,'Add to Wave','')); await L.sleep(8000); say(await M.notices(ems,L,'othing added|hoose')); say(await M.bt(api,W,b.id));
await ems.open('Batch Transfers',b.id); await ems.tab('Select Wave Operations').catch(e=>say('tab '+e.message.slice(0,150))); await L.sleep(1500); await ems.shot('wavetab'); const {loc}=await ems.item('Select Wave Operations'); say(L.norm(await loc.innerText()).slice(0,300));
