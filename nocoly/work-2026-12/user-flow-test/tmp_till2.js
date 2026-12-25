const l=(await api.find('Product Variants','TEST UAT POS',['Display Name','Barcode'],{pageSize:80})).filter(x=>x.Barcode); log(l.length,JSON.stringify(l.slice(0,4).map(x=>[x['Display Name'],x.Barcode])));
const pick=async(re)=>{ const s=T.f().locator('select').filter({hasText:'No preset'}).first(); const o=await s.evaluate((e,r)=>{const x=[...e.options].find(o=>new RegExp(r,'i').test(o.text)); return x?{v:x.value,t:x.text}:null},re); await s.selectOption(o.v); await sleep(700); return o.t; };
const code=l[0].Barcode; const qty=async()=>{ const o=String(await order()); return o.slice(0,170); };
log('1',await pick('Returns')); log('2',await pick('^No preset')); await scan(code); await sleep(700); log('scan after Returns → No preset:',await T.toast(),'|',await qty());
log('3',await pick('Returns')); await sleep(300); log('with Returns the line turns:',await qty()); await scan(code); await sleep(700); log('scan under Returns:',await qty());
await T.click('Clear',false).catch(async()=>{ await T.click('🗑',false).catch(()=>{}); }); await sleep(600); log('cleared:',await qty()); log('4',await pick('^No preset'));
