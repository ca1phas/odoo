let f=page.frames().find(x=>x!==page.mainFrame()&&/plugin|blob|view|srcdoc|about/.test(x.url()))||null; for(const x of page.frames()) if(x!==page.mainFrame()&&await x.evaluate(()=>/Customers/.test(document.body&&document.body.innerText||'')).catch(()=>false)) f=x;
const T=async()=> (await f.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ').slice(0,240);
const i=f.locator('input[placeholder^="Search"]').first(); await i.fill('TEST QA Customer'); await i.press('Enter'); await page.waitForTimeout(7000);
await f.getByText('TEST QA Customer',{exact:true}).last().click({timeout:9000}).catch(e=>log('no card',e.message.slice(0,90))); await page.waitForTimeout(9000); log('form',await T());
await f.getByText(/^Opportunit/).first().click({timeout:9000}).catch(e=>log('no button',e.message.slice(0,90))); await page.waitForTimeout(7000); const t=await T(); log('Opportunities:',/Something went wrong/.test(t)?'CRASH':'ok',t);
