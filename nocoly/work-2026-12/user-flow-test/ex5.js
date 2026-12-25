// which requests does the web app itself send when a record page opens and a new form opens
const { chromium } = require('playwright');
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
(async()=>{
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1600,height:1100}, locale:'en-US', timezoneId:'Asia/Kuala_Lumpur'});
  await ctx.addCookies([{name:'i18n_langtag',value:'en',domain:'.nocoly.com',path:'/'}]);
  const p=await ctx.newPage();
  const seen={};
  p.on('request',r=>{const u=r.url(); if(/wwwapi|workflow|api/i.test(u)&&!/\.(js|css|png|svg|jpg|woff2?)/.test(u)){const k=r.method()+' '+u.split('?')[0]; if(!seen[k]){seen[k]=1; console.log(k, (r.postData()||'').slice(0,260), Object.keys(r.headers()).filter(h=>/auth|account|token|md|x-/i.test(h)).join(','));}}});
  await p.goto(`https://www.nocoly.com/app/${APP}/6ab09897e43d174ab3752d7b/6ab09897e43d174ab3752d7f/row/7dd2be4e-0afc-4faf-896c-cf734b9d02ec`,{waitUntil:'domcontentloaded'});
  await p.waitForTimeout(9000);
  await b.close();
})();
