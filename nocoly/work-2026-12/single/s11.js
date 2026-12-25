const M=process.mainModule.require(_p); const B=W.keep.B; const F='WMS-17';
await W.S(F,6,'Put In Pack, then Print Labels (Products, Operation Quantities, 4 x 12) on BATCH/00101','One package holds the 25; one file with 25 labels','PACK/00108 on both deliveries (10 + 15 = 25); Printed Documents has one file Labels 4 x 12.docx with 25 labels TEST UAT WMS B Bracket','pass');
const v=await M.bgo(ems,api,L,W,B,'Validate','Done'); say(v); await L.sleep(8000);
const a=await W.tt(W.keep.b), c=await W.tt(W.keep.c), s=await W.st(W.P+'B Bracket',true); say(await M.bt(api,W,B),a,c,s);
await ems.open('Batch Transfers',B); say('done buttons: '+(await ems.buttons()).map(b=>b.name).join(', ')); say('menu: '+await M.menu(ems,L).catch(e=>e.message.slice(0,200)));
for(const f of ['Description','Scheduled Date','Responsible','Transfers to Add']) say(f+' '+JSON.stringify(await ems.state(f).catch(e=>e.message.slice(0,80))));
