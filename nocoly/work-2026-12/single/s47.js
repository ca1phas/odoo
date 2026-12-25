const M=process.mainModule.require(_p); const k=W.keep;
for(const [n,c] of [['c1','Customer'],['c2','Customer'],['c3','Customer'],['o1','Owner']]){ if(k[n]) continue; const d=await W.make('B Deliveries',{'Contact':W.P+c,'Source Document':W.P+'B WMS-18 '+n},[{Product:W.P+'B Bracket',Demand:2}]); if(d.fail||d.bad.length) say(JSON.stringify(d).slice(0,300)); k[n]=d.id; await W.press(d.id,'Mark as To Do',{confirm:true}); await W.until(d.id,'Ready',40); await L.sleep(1000); }
await L.sleep(15000); for(const n of ['c1','c2','c3','o1']) say(n,(await W.tt(k[n])).split('\n')[0]);
for(const b of await api.find('Batch Transfers','',['Batch Reference'],{where:{'Operation Type':k.T},pageSize:10})) say(await M.bt(api,W,b._rowid));
