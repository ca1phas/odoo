const A='https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; await page.setViewportSize({width:1280,height:3300}); await page.goto(A+'/_/6aba250de320fa9d4cd87cbd',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(8000);
for(const n of ['Sales','Invoicing','CRM']){ await page.locator(`text="${n}"`).first().click({timeout:4000}).catch(e=>log(n,e.message.slice(0,60))); await page.waitForTimeout(700); }
const o=page.locator('text="Operations"').first(); await o.click().catch(()=>{}); await page.waitForTimeout(1200);
await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/nav/fin.png',clip:{x:0,y:0,width:240,height:3240}}); await page.setViewportSize({width:1440,height:900});
