const M=process.mainModule.require(_p); const k=W.keep; await ems.open('Batch Transfers',k.WV); 
const {loc}=await ems.item('Select Wave Operations').catch(e=>({})); say(!!loc); await ems.tab('Select Wave Operations').catch(e=>say(e.message.slice(0,100)));
say(await M.wavePick(ems,L,'TEST UAT WMS B Bracket',['UWA/OUT/03106','UWA/OUT/03108'])); await ems.shot('afterpick'); const n0=ems.net.length; const r=await ems.save(); say(JSON.stringify(r)); await L.sleep(2000); say(JSON.stringify(ems.net.slice(n0)).slice(0,1500)); await ems.shot('aftersave');
say(JSON.stringify(await api.get('Batch Transfers',k.WV,['Select Wave Operations']))); say(JSON.stringify((await api.related('Batch Transfers',k.WV,'Select Wave Operations',['Product']))).slice(0,300));
