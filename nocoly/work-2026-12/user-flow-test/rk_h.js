const X=async(n,f)=>{try{log(n,J(await f()))}catch(e){log(n+' ERR '+e.message.slice(0,400))}};
const cash=async()=>{ await T.click('TEST UAT POS V3 cash two',false); await sleep(400); await T.click('Validate'); const r=await done(); await nextOrder(); return r.slice(0,330)};
const tbtn=(t)=>T.f().locator('.absolute.inset-0 button').filter({hasText:new RegExp('^\\s*'+t)}).first();
const hdr=async()=>(await T.text()).slice(0,190);
const pre=async n=>{ await T.f().locator('select').first().selectOption(n?{label:n}:{index:0}); await sleep(1500); };
