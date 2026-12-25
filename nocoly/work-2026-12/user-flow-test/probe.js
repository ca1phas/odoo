const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1600,height:950}, locale:'en-US', timezoneId:'Asia/Kuala_Lumpur'});
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9',{waitUntil:'domcontentloaded',timeout:90000}).catch(e=>console.log('goto',e.message));
  await p.waitForTimeout(15000);
  console.log(p.url());
  console.log((await p.title()));
  console.log((await p.evaluate(()=>document.body.innerText)).slice(0,1500));
  await p.screenshot({path:'shots/probe.png'});
  console.log(errs.slice(0,5));
  await b.close();
})();
