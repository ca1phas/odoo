// presses one button on several records, each in its own tab, all tabs at nearly the same moment (as several workers do)
const BASE='https://www.nocoly.com', APPID='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', WSID='6ac303825e337edf2bf1b7b4', VIEW='6ac303825e337edf2bf1b7b8';
async function many(ids, name, gapMs=0){
  const rx=new RegExp('^\\s*'+name+'\\s*$'); const tabs=[];
  const open1=async id=>{ const p=await ems.ctx.newPage(); await p.goto(`${BASE}/app/${APPID}/${WSID}/${VIEW}/row/${id}`,{waitUntil:'domcontentloaded',timeout:60000}); const b=p.locator('.recordHeader .recordCustomButton').filter({hasText:rx}).first(); await b.waitFor({state:'visible',timeout:45000}).catch(()=>{}); return {id,p,b,ok:await b.isVisible().catch(()=>false)}; };
  for(const g of [ids]) tabs.push(...await Promise.all(g.map(id=>open1(id).catch(e=>({id,err:e.message.slice(0,100)})))));
  const out=[]; const t0=Date.now();
  await Promise.all(tabs.map(async (t,i)=>{ if(!t.ok){ out.push(t.id.slice(0,8)+' no button '+(t.err||'')); return; } if(gapMs) await sleep(gapMs*i); await t.b.click(); t.at=Date.now()-t0; }));
  await sleep(2500);
  for(const t of tabs){ if(t.p){ const w=await t.p.locator('.hap-modal:visible, .mdModal:visible').last().innerText().catch(()=>''); if(w) t.win=w.replace(/\s+/g,' ').slice(0,160); const m=await t.p.locator('.hap-message:visible, .hap-notification:visible, .mdAlertDialog:visible').allInnerTexts().catch(()=>[]); t.msg=m.join(' | ').slice(0,160); if(!t.win) await t.p.close().catch(()=>{}); } }
  return {pressed:tabs.filter(t=>t.at!==undefined).map(t=>[t.id.slice(0,8),t.at,t.win||'',t.msg||'']),out,left:tabs.filter(t=>t.win)};
}
const REC=JSON.parse(require('fs').readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/lb/recs.json'));
const ids=REC.slice(0,6).map(r=>r[1]).concat([]);
log(JSON.stringify((await many(ids,'Mark as To Do')).pressed));
