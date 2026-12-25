const { chromium } = require('playwright');
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
(async()=>{
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1600,height:1000}, locale:'en-US', timezoneId:'Asia/Kuala_Lumpur'});
  await ctx.addCookies([{name:'i18n_langtag',value:'en',domain:'.nocoly.com',path:'/'}]);
  const p=await ctx.newPage();
  await p.goto(`https://www.nocoly.com/app/${APP}/6aacb0cd5255d30a7632278a/6aad111de43d174ab374fb5f`,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('.addRecord, .addNewRecord, [class*=addRecord]',{timeout:20000}).catch(()=>console.log('no addRecord sel'));
  const t0=Date.now();
  await p.getByText('New Opportunity',{exact:true}).first().click();
  await p.waitForSelector('.customFieldsContainer, .customFieldItem',{timeout:15000}).catch(()=>console.log('no form'));
  await p.waitForTimeout(2500);
  const info=await p.evaluate(()=>{
    const m=[...document.querySelectorAll('.mdModal, .ant-modal, [role=dialog]')].filter(e=>e.offsetWidth>0).map(e=>({cls:e.className.slice(0,200),w:e.offsetWidth,h:e.offsetHeight}));
    const items=[...document.querySelectorAll('.customFieldItem')].map(e=>({id:e.id,cls:e.className.slice(0,120),label:(e.querySelector('.customFormItemLabel, .controlLabelName')||{}).innerText,ctl:(e.querySelector('.customFormItemControl')||{}).outerHTML?.replace(/\s+/g,' ').slice(0,420)}));
    const btns=[...document.querySelectorAll('.mdModal button, .ant-modal button, .Button')].filter(e=>e.offsetWidth>0).map(e=>({t:e.innerText,c:e.className.slice(0,100)}));
    return {m,items,btns};
  });
  console.log(JSON.stringify(info.m)); console.log(JSON.stringify(info.btns));
  for(const i of info.items) console.log('\n#',i.id,'|',i.cls,'|',i.label,'\n   ',i.ctl);
  await p.screenshot({path:'shots/ex2.png'});
  await b.close(); console.log(Date.now()-t0);
})();
