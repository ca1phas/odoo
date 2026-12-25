const { chromium } = require('playwright');
const fs=require('fs');
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
(async()=>{
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1600,height:1100}, locale:'en-US', timezoneId:'Asia/Kuala_Lumpur'});
  await ctx.addCookies([{name:'i18n_langtag',value:'en',domain:'.nocoly.com',path:'/'}]);
  const m=JSON.parse(fs.readFileSync('snap/ws/6ab09897e43d174ab3752d7b.json'));
  console.log(m.info.views.map(v=>[v.viewId,v.name,v.viewType]).join(' ; '));
  const p=await ctx.newPage();
  // list page of Orders: find a row id through the network
  const rows=[]; p.on('response',async r=>{ if(/GetFilterRows$/.test(r.url())){ try{const j=await r.json(); const d=j.data?.data||j.data?.rows||[]; d.slice(0,3).forEach(x=>rows.push(x.rowid));}catch(e){} }});
  await p.goto(`https://www.nocoly.com/app/${APP}/6ab098785d273c4a416772f5/6ab09897e43d174ab3752d7b`,{waitUntil:'domcontentloaded'});
  await p.waitForTimeout(8000);
  console.log('rows',rows);
  await p.screenshot({path:'shots/ex4-list.png'});
  if(rows[0]){
    const v=m.info.views[0].viewId;
    await p.goto(`https://www.nocoly.com/app/${APP}/6ab09897e43d174ab3752d7b/${v}/row/${rows[0]}`,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('.customFormItem',{timeout:20000}).catch(()=>console.log('no items'));
    await p.waitForTimeout(3000);
    console.log(p.url());
    await p.screenshot({path:'shots/ex4-rec.png'});
    fs.writeFileSync('rec.html',await p.evaluate(()=>document.body.outerHTML));
  }
  await b.close();
})();
