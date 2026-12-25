const { chromium } = require('playwright');
const fs=require('fs');
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
(async()=>{
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1600,height:1000}, locale:'en-US', timezoneId:'Asia/Kuala_Lumpur'});
  await ctx.addCookies([{name:'i18n_langtag',value:'en',domain:'.nocoly.com',path:'/'}]);
  const p=await ctx.newPage();
  await p.goto(`https://www.nocoly.com/app/${APP}/6aacb0cd5255d30a7632278a/6aad111de43d174ab374fb5f`,{waitUntil:'domcontentloaded'});
  await p.getByText('New Opportunity',{exact:true}).first().click({timeout:20000});
  await p.waitForSelector('.workSheetNewRecord',{timeout:15000});
  await p.waitForTimeout(3500);
  const html=await p.evaluate(()=>document.querySelector('.workSheetNewRecord').outerHTML);
  fs.writeFileSync('newrec.html',html);
  const cls=await p.evaluate(()=>{const c={};document.querySelectorAll('.workSheetNewRecord *').forEach(e=>{(e.getAttribute('class')||'').split(/\s+/).forEach(x=>{if(x&&!/^(css|sc)-/.test(x))c[x]=(c[x]||0)+1})});return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,120)});
  console.log(JSON.stringify(cls));
  await p.screenshot({path:'shots/ex3.png'});
  await b.close();
})();
