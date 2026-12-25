const btns=async()=>T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 button')].map(b=>b.innerText+(b.disabled?'(off)':'')).join(' | '));
const box=T.f().locator('.absolute.inset-0 input'); 
await T.f().locator('.absolute.inset-0 input[placeholder="Counted"]').first().fill('52'); await sleep(300);
const n=await box.count(); for(let i=0;i<n;i++){ if((await box.nth(i).inputValue())==='567.70'){ await box.nth(i).fill('547.70'); break; } } await sleep(300);
await T.click('Close the session'); await sleep(600); log(await btns()); await T.click('Proceed anyway'); 
for(let i=0;i<30;i++){ await sleep(1500); const w=await T.win(); if(/Accept the difference|was not closed|is closed/i.test(w)) break; }
log((await T.win()).slice(0,900)); log('closing:', await btns()); await ems.shot('fix-closing');
await T.f().locator('.absolute.inset-0 button').filter({hasText:'✕'}).first().click(); await sleep(500);
await T.f().locator('button').filter({hasText:'POS/2026/00098'}).first().click(); await sleep(3500); log('again:', await btns());
const id=(await api.find('Sessions','POS/2026/00098',['Session ID']))[0]._rowid; log(await api.get('Sessions',id,['Status','Closing Cash Counted','Expected Cash in Drawer','Cash Difference']).catch(e=>e.message));
