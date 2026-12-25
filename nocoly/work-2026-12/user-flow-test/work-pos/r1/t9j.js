globalThis.SES='3e61d1a7-3617-401d-ba4f-45dee09188cb'; const wt=async()=>{for(let i=0;i<15;i++){await sleep(600); if(!/Loading/.test(await T.win()))break;}};
await T.click('Back to the order'); await sleep(400); if(/VALIDATE|Validate/.test(await T.text())) await T.click('Back',false).catch(()=>{}); await sleep(300);
await T.click('🕑',false); await wt(); await T.click('Sat 26/12'); await T.f().locator('.absolute.inset-0 button.font-mono').first().click(); await sleep(300); log((await T.text()).slice(150,240));
log((await sell([],'Card')).slice?.(0,330)); let o=await lastOrder(['Preset Time','POS Preset']); log(J(o));
await nextOrder(); await T.click('🗂',false); await sleep(400); await T.click('Resume'); await sleep(500); log('resumed',(await T.text()).slice(150,260)); log(((await sell([],'Cash'))||'').slice(0,200)); 
await nextOrder(); log('plain',((await sell([['Tea',1]],'Cash'))||'').slice(0,260)); await nextOrder();
await T.click('🧾 Orders',false); await sleep(2500); log((await T.win()).slice(0,420)); 
