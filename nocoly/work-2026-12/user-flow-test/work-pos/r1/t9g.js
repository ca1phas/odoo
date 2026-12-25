await nextOrder(); const X=T.f(); const pickT=async h=>{ await T.click('🕑',false); for(let i=0;i<15;i++){await sleep(700); if(!/Loading/.test(await T.win()))break;} const b=T.f().locator('.absolute.inset-0 button.font-mono').filter({hasText:h}).first(); const off=await b.isDisabled(); if(off){ const t=await b.innerText(); await T.f().locator('.absolute.inset-0 button').filter({hasText:'✕'}).first().click(); return 'OFF '+t; } await b.click(); await sleep(300); return 'ok'; };
const wt=async()=>{for(let i=0;i<15;i++){await sleep(600); if(!/Loading/.test(await T.win()))break;}}; const x=async()=>{await T.f().locator('.absolute.inset-0 button').filter({hasText:'✕'}).first().click(); await sleep(300);};
log('new order head',(await T.text()).slice(0,60), await T.btn('🕑',false).count());
await tap('Mug',1); await preset('TEST UAT POS Pick-up'); await wt(); await x(); log(await pickT('15:20')); await T.click('Park',false); await sleep(1500);
await tap('Tea',2); await preset('TEST UAT POS Pick-up'); await wt(); log('win',(await T.win()).slice(150,260)); await ems.shot('b9_full'); await x(); log(await pickT('15:20')); log(await pickT('15:40'));
await T.click('🗂',false); await sleep(400); log('parked',await T.win()); await x();
log('head',(await T.text()).slice(150,220));
