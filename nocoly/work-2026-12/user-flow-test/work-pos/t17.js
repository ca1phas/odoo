const st=async()=>J(await api.get('POS System',KTILL,['Station Status','Active Session']));
const cur=async()=>{ const r=await api.related('POS Configs',KIOSK,'Sessions',['Session ID','Status']); return r.find(x=>x.Status!=='Closed & Posted'); };
await ems.open('POS Configs',KIOSK); log((await ems.press('Open Session',{confirm:true})).messages); let c; for(let i=0;i<20&&!c;i++){ await sleep(1500); c=await cur(); } log('session',J(c)); await sleep(8000); log('opened',await st());
await ems.open('Sessions',c._rowid); log(J(await ems.press('Cancel Session',{confirm:true}))); for(let i=0;i<8;i++){ await sleep(2500); const x=await st(); if(!/Open/.test(x)){ log(i,x); break; } if(i===7) log('still',x); }
log('left',J(await cur())); 
c=null; await ems.open('POS Configs',KIOSK); await ems.press('Open Session',{confirm:true}); for(let i=0;i<20&&!c;i++){ await sleep(1500); c=await cur(); } log('second',J(c)); await sleep(6000); log(await st());
await ems.open('Sessions',c._rowid); log(J(await ems.buttons())); globalThis.KS=c._rowid;
