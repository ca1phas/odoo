const A='https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; await page.setViewportSize({width:1280,height:2300});
await page.goto(A+'/_/'+'6aba250de320fa9d4cd87cbd',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(9000); log('page',page.url().replace(A,''));
await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/nav/side.png',clip:{x:0,y:0,width:250,height:2300}});
const pop=page.context().waitForEvent('page',{timeout:9000}).catch(()=>null);
const b=page.getByText('Lost Reasons',{exact:true}); log('buttons named Lost Reasons',await b.count()); await b.last().click({timeout:5000}).catch(e=>log('click',e.message.slice(0,80))); const p2=await pop; const q=p2||page; await q.waitForTimeout(7000); log('button Lost Reasons opens',q.url().replace(A,''),'|',await q.title(), '|', (await q.evaluate(()=>document.body.innerText.replace(/\s+/g,' '))).includes('Lost Reason')); if(p2) await p2.close(); await page.setViewportSize({width:1440,height:900});
