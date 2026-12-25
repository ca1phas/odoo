const A='https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; await page.setViewportSize({width:1280,height:1250}); await page.goto(A+'/_/6aba250de320fa9d4cd87cbd',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(8000);
const side=page.locator('text="Dashboards"').first(); const clip={x:0,y:0,width:250,height:1200};
await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/nav/d1.png',clip});
await page.locator('text="Sales"').first().click({timeout:5000}).catch(e=>log(e.message.slice(0,80))); await page.waitForTimeout(1200); await page.locator('text="Sales Analysis"').first().click({timeout:5000}).catch(e=>log(e.message.slice(0,80))); await page.waitForTimeout(6000);
log(page.url().replace(A,''), await page.title()); await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/nav/d2.png',clip:{x:0,y:0,width:760,height:1200}}); await page.setViewportSize({width:1440,height:900});
