const { chromium } = require('playwright');
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
(async()=>{
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1600,height:1000}, locale:'en-US', timezoneId:'Asia/Kuala_Lumpur'});
  const urls = {
    newrec:`https://www.nocoly.com/app/${APP}/newrecord/6aad111de43d174ab374fb5f/`,
    list:`https://www.nocoly.com/app/${APP}/6aacb0cd5255d30a7632278a/6aad111de43d174ab374fb5f`,
  };
  await Promise.all(Object.entries(urls).map(async([k,u])=>{
    const p=await ctx.newPage();
    await p.goto(u,{waitUntil:'domcontentloaded',timeout:60000}).catch(e=>console.log(k,e.message));
    await p.waitForTimeout(12000);
    console.log(k,p.url()); 
    console.log((await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(-1500));
    await p.screenshot({path:`shots/ex1-${k}.png`});
  }));
  await b.close();
})();
