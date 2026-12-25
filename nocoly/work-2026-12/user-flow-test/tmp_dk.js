const er=[]; page.on('pageerror',e=>er.push(String(e).slice(0,120)));
await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6b2dfc3abb0a1fd6d9c6c27b/6b2dfcac4c38d63d3e83cdae',{waitUntil:'domcontentloaded'});
let t=''; for(let i=0;i<40;i++){ await page.waitForTimeout(1000); for(const f of page.frames()){ const x=await f.evaluate(()=>document.body?document.body.innerText.replace(/\s+/g,' ').slice(0,400):'').catch(()=>''); if(/Pipeline/.test(x)&&/New/.test(x)&&f!==page.mainFrame()) t=x; } if(t.length>250) break; }
log('after',t.slice(0,350),'errors',er.length,er.slice(0,3)); await ems.shot('deck-live');
