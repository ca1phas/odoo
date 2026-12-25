const M=process.mainModule.require(_p); const B=W.keep.B; const F='WMS-17'; const ids=[W.keep.a||(await W.id('UWA/OUT/03006')),W.keep.b||(await W.id('UWA/OUT/03007')),W.keep.c];
W.keep.a=ids[0];W.keep.b=ids[1];

let s3=await M.bt(api,W,B); for(const i of ids){ const m=await api.related('Transfer',i,'Operations',['Scheduled Date']); s3+=' | op '+m.map(x=>x['Scheduled Date']).join(','); } say(s3);
const sum=async()=>{const o=[];for(const i of ids){const t=await W.t(i);o.push(`${t.ref} ${t.status} ${t.ops.join(';')}`)}return o.join(' | ')+' || '+await W.st(W.P+'B Bracket')};
const u=await M.bgo(ems,api,L,W,B,'Unreserve',''); await api.wait('Transfer',ids[2],'Status','Waiting',40); await L.sleep(4000); const x1=await sum(); say(u,x1);
const v=await M.bgo(ems,api,L,W,B,'Check Availability',''); for(const i of ids) await api.wait('Transfer',i,'Status','Ready',40); await L.sleep(4000); const x2=await sum(); say(v,x2);
