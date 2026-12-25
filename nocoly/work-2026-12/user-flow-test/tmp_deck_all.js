const WS='https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6b2dfc3abb0a1fd6d9c6c27b';
const see=async(name,id)=>{ const errs=[]; const h=m=>{ if(m.type()==='error'&&/plugin|bundle|React|TypeError/i.test(m.text())) errs.push(m.text().slice(0,140)) }; page.on('console',h); const t0=Date.now();
 await page.goto(WS+'/'+id,{waitUntil:'domcontentloaded'}); let f=null,t='';
 for(let i=0;i<40;i++){ await page.waitForTimeout(600); for(const x of page.frames()) if(x!==page.mainFrame()){ const y=await x.evaluate(()=>document.body?document.body.innerText:'').catch(()=>''); if(y.length>100) { f=x; t=y; } } if(f&&!/^\s*Loading/.test(t)) break; }
 await page.waitForTimeout(2600); t=f?(await f.evaluate(()=>document.body.innerText)).replace(/\s+/g,' '):''; page.off('console',h); await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/deck/shots/live-'+name.replace(/ /g,'')+'.jpg',type:'jpeg',quality:55});
 log((f&&!/Something went wrong|no access|not found/i.test(t)?'ok   ':'FAULT')+' '+name+' '+((Date.now()-t0)/1000).toFixed(0)+' s | '+t.slice(0,165)+(errs.length?' | ERRORS '+errs.join(' / '):'')); };
for(const [n,i] of LIST) await see(n,i);
