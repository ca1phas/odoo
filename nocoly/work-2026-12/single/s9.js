const M=process.mainModule.require(_p); const B=W.keep.B; 
await ems.page.goto('about:blank'); 
say(await M.bgo(ems,api,L,W,B,'Print Labels','',{fill:{'Label Format':'4 x 12'},confirm:true})); await L.sleep(20000);
const d=(await api.get('Batch Transfers',B,['Printed Documents','Label Format'])); say(JSON.stringify(d).slice(0,900));
