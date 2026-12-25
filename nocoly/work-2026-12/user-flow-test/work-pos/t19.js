const S='21ecb292-d79c-400d-8def-ce5c9df4d394'; log((await T.open(KTILL)).slice(0,150));
await T.f().locator('button').filter({hasText:'POS/2026/00100'}).first().click(); await sleep(3000); log((await T.win()).slice(0,250));
await T.f().locator('.absolute.inset-0 input').first().fill('200'); await T.click('Open the register'); await sleep(15000);
log(J(await api.get('Sessions',S,['Status','Opening Cash Counted','Opening Cash Expected','Expected Cash in Drawer'])), J(await api.related('Sessions',S,'Journal Entries',['Number','Status'])));
await T.f().locator('button').filter({hasText:'POS/2026/00100'}).first().click(); await sleep(3500); log((await T.win()).slice(0,400)); await T.click('Close the session'); for(let i=0;i<30;i++){ await sleep(1500); if(/is closed|not closed|Your notices|Proceed/i.test(await T.win())) break; } log((await T.win()).slice(0,300));
