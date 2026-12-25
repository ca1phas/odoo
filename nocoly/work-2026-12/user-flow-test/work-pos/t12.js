await T.open(TILL); await T.f().locator('button').filter({hasText:'POS/2026/00098'}).first().click(); await sleep(3500); log((await T.win()).slice(0,900));
const btns=async()=>T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 button')].map(b=>b.innerText+(b.disabled?'(off)':'')).join(' | ')); log('open:',await btns());
// ordinary cash out of 1.00 while the session is open
await T.click('Cash in / out',false); const ins=T.f().locator('.absolute.inset-0 input'); await T.f().locator('.absolute.inset-0 input[placeholder="Amount"]').fill('1'); await T.f().locator('.absolute.inset-0 input[placeholder="Reason"]').fill('TEST UAT POS parking'); await T.click('Save'); await sleep(7000); log((await T.win()).slice(0,420));
