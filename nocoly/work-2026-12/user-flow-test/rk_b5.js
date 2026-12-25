const X=async(n,f)=>{try{log(n,J(await f()))}catch(e){log(n+' ERR '+e.message.slice(0,300))}};
const VS='2bc534e9-9f67-4a5d-8b6b-817fe369ec77';
await ems.open('POS Configs',VS); log('before',J((await ems.buttons()).map(b=>b.name)));
await X('open',()=>ems.press('Open Session',{confirm:true}));
const t0=Date.now(); let b=[]; for(let i=0;i<25;i++){ await sleep(1500); const s=await api.get('POS Configs',VS,['Current Session']); if(s['Current Session']){log((Date.now()-t0)+'ms',J(s));break;} }
await ems.reload(); log('after',J((await ems.buttons()).map(b=>b.name))); await ems.shot('b5');
await ems.list('POS Configs'); log(J(await ems.listRows('TEST UAT POS V3 shop')).slice(0,300));
