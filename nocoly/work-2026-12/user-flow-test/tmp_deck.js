const WS='https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6b2dfc3abb0a1fd6d9c6c27b';
globalThis.deck=async(name)=>{ const errs=[]; const h=m=>{ if(m.type()==='error'&&/plugin|bundle|React|TypeError/i.test(m.text())) errs.push(m.text().slice(0,140)) }; page.on('console',h);
 const l=page.getByText(name,{exact:true}); let f=null; const t0=Date.now();
 for(let i=0;i<40;i++){ await page.waitForTimeout(700); for(const x of page.frames()) if(x!==page.mainFrame()){ const t=await x.evaluate(()=>document.body?document.body.innerText:'').catch(()=>''); if(t.length>120&&!/Loading/.test(t.slice(0,60))) { f=x; } } if(f) break; }
 await page.waitForTimeout(2500); const t=f?(await f.evaluate(()=>document.body.innerText)).replace(/\s+/g,' '):''; page.off('console',h); return {name,ms:Date.now()-t0,ok:!!f&&!/Something went wrong/.test(t),text:t.slice(0,230),errs}; };
await page.goto(WS+'/6b2dfcac4c38d63d3e83cdae',{waitUntil:'domcontentloaded'}); log(JSON.stringify(await deck('CRM')));
