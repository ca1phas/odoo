const M=process.mainModule.require(_p); const B=W.keep.B;
await ems.open('Batch Transfers',B); say('draft buttons: '+(await ems.buttons()).map(b=>b.name).join(', '));
say(await W.go(B,'Confirm',null,{confirm:true}).catch(e=>e.message)); say((await api.wait('Batch Transfers',B,'Status','In Progress',60)).value);
await api.wait('Transfer',W.keep.c,'Status','Ready',40); say(await M.bt(api,W,B));
await ems.open('Batch Transfers',B); say('in progress buttons: '+(await ems.buttons()).map(b=>b.name).join(', '));
const t=await W.look('Batch Transfers',B,'Transfers','b-transfers').catch(e=>e.message); say('LIST '+t.slice(0,500));
await ems.open('Transfer',W.keep.c); say('transfer buttons: '+(await ems.buttons()).map(b=>b.name).join(', ')); 
