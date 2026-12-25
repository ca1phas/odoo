await T.click('Open the register'); for(let i=0;i<25;i++){ await sleep(1000); if(/POS\/2026\/00114 ·/.test(await T.text()) && !(await T.win())) break; } 
const ss=await api.find('Sessions','POS/2026/00114',['Status']); log(ss); globalThis.SES=ss[0]._rowid;
await tap('Tea',1); await preset('TEST UAT POS Pick-up'); await sleep(2500); log('WIN',await T.win()); await ems.shot('b9_times');
await T.f().locator('.absolute.inset-0 button').filter({hasText:'✕'}).first().click(); await sleep(400); log('head',(await T.text()).slice(0,330));
await T.click('Payment'); await sleep(2500); log('PAY',(await T.win()).slice(0,200));
const slots=T.f().locator('.absolute.inset-0 button.font-mono'); log('n',await slots.count()); const first=(await slots.first().innerText()); await slots.first().click(); await sleep(400); log('chosen',first,(await T.text()).slice(120,330));
const v=await sell([]); log(typeof v==='string'?v.slice(0,400):J(v).slice(0,400));
