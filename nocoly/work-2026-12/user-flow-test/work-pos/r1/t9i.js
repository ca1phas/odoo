await nextOrder(); const wt=async()=>{for(let i=0;i<15;i++){await sleep(600); if(!/Loading/.test(await T.win()))break;}};
await tap('Tea',1); await preset('TEST UAT POS Pick-up'); await wt(); await T.f().locator('.absolute.inset-0 button.font-mono').filter({hasText:'16:00'}).first().click(); await sleep(300); log((await T.text()).slice(150,220));
