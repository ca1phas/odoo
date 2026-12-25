const M=process.mainModule.require(_p); const k=W.keep; const mine=/BATCH\/0010[1-7]"/;
say(await M.tick(ems,L,'Batch Transfers',undefined,'BATCH/0010',/BATCH/,/BATCH\/0010[57]"/).catch(async e=>{await ems.shot('tick');return e.message})); await ems.shot('ticked');
say(JSON.stringify(await M.bar(ems,L,'Merge').catch(async e=>{await ems.shot('bar');return e.message.slice(0,200)}))); const m=await ems.watch(6000).catch(()=>[]); say('says '+m.join('; ')); await ems.shot('merge1'); await L.sleep(6000);
for(const i of [k.M1,k.MR]) say(await M.bt(api,W,i), (await api.get('Batch Transfers',i,['Operation Result']))['Operation Result']);
