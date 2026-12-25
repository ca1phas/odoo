const M=process.mainModule.require(_p); const k=W.keep; const rd=async()=>{for(const i of [k.M1,k.M2,k.MR]) say(await M.bt(api,W,i), 'RESULT '+(await api.get('Batch Transfers',i,['Operation Result']))['Operation Result']);};
say(await M.tick(ems,L,'Batch Transfers',undefined,'BATCH/0010',/BATCH/,/BATCH\/0010[57]"/)); say(JSON.stringify(await M.more(ems,L,'Merge'))); await L.sleep(8000); await rd();
say(await M.tick(ems,L,'Batch Transfers',undefined,'BATCH/0010',/BATCH/,/BATCH\/0010[56]"/)); say(JSON.stringify(await M.more(ems,L,'Merge'))); await L.sleep(12000); await rd();
