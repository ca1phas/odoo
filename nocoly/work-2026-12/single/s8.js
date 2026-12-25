const M=process.mainModule.require(_p); const B=W.keep.B; const F='WMS-17';
await W.S(F,5,'Validate UWA/OUT/03006 (5) on its own','Leaves the batch; batch In Progress with two','UWA/OUT/03006 Done, no batch on it; BATCH/00101 In Progress with UWA/OUT/03007 and 03008','pass');
say(await M.bgo(ems,api,L,W,B,'Put In Pack','')); await L.sleep(15000); say(await W.tt(W.keep.b)); say(await W.tt(W.keep.c));
await ems.open('Batch Transfers',B); const p=await ems.press('Print Labels',{confirm:false}); await L.sleep(1500); await ems.shot('labels'); say(JSON.stringify(p).slice(0,700)); await ems.discard().catch(()=>{});
