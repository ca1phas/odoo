const CUT='e59dd9f1-e9fe-4e2d-a3a9-b14f3a4df599', ASM='496bc97e-f130-452a-a20e-e1712354e17d', TABLE='9e87345e-1480-4d38-8f5b-c60423dcb91c';
const now=()=>new Date(Date.now()+8*3600e3).toISOString().slice(11,19);
const slp=ms=>new Promise(r=>setTimeout(r,ms));
const WOF=['Work Order','Status','Work Center','Quantity','Expected Duration','Real Duration'];
async function wos(mo){ return (await api.related('Manufacturing Orders',mo,'Work Orders',WOF)); }
const short=a=>a.map(w=>`${w['Work Order'].replace('TEST UAT ','')} [${w['Work Center'].replace('TEST UAT MRP ','')}] ${w.Status} q${w.Quantity} exp ${w['Expected Duration']} real ${w['Real Duration']}`).join(' | ');
async function tl(wo){ return (await api.related('Work Orders',wo,'Time',['Loss Reason','Effectiveness','Start Date','End Date','Duration'])).map(t=>`${t['Loss Reason']}/${t.Effectiveness} ${String(t['Start Date']).slice(11)}-${String(t['End Date']).slice(11)} ${t.Duration}`).join(' | '); }
async function make(ws,vals,view){ await ems.list(ws,view); await ems.page.waitForSelector('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]',{timeout:45000}); await ems.startNew(); await ems.fill(vals); return ems.submit(); }
async function mk(vals){ const r=await make('Manufacturing Orders',vals,'Manufacturing Orders'); if(!r.rowId) {log('MO not made',JSON.stringify(r)); return null;} return r.rowId; }
async function mo(id,f=['Reference','State','MO Readiness','Quantity To Produce','Bill of Material']){ return api.get('Manufacturing Orders',id,f); }
async function until(fn,sec=60){ const t=Date.now(); let v; while(Date.now()-t<sec*1000){ v=await fn(); if(v) return v; await slp(2000);} return v; }
const A='5b54eaaa-cb56-45f4-90ef-0365fcd17cde', B='06af2d2d-4a52-46a4-b563-9900ec529c86';
const woid=async(m,n)=>(await wos(m)).find(w=>w['Work Order'].includes(n))._rowid;
const WO=async id=>{const w=await api.get('Work Orders',id,['Status','Expected Duration','Real Duration','Working Since','Work Center']); return `${w.Status} exp ${w['Expected Duration']} real ${w['Real Duration']} since ${w['Working Since']} @${w['Work Center']}`;};
ems.page.setDefaultTimeout(30000);
const notices = async (word, n = 6) => {
  const pan = page.locator('.ChatPanel-inbox.ChatPanel-active');
  if (!(await pan.count()) || !(await pan.first().isVisible())) { await page.mouse.click(1575, 253); await sleep(2200); }
  await ems.idle(600, 5000); const t = await pan.first().innerText().catch(() => '');
  await page.mouse.click(1522, 526).catch(() => {}); await sleep(300);
  return t.split(/(?=【)/).slice(1).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => !word || x.includes(word)).slice(0, n);
};
const TM='f9771a9e-b7cf-4768-841d-5ea18aebe675', OM='0ba3525f-b78e-4a1f-8038-21e433032ae4', TOPM='d59b491d-52e5-4e93-b866-662c2dbf7c84';
const smv=async id=>{const m=await api.get('Stock Moves',id,['Product','Quantity','Value','Unit Cost','Value Description','Landed Costs']); delete m._rowid; return JSON.stringify(m);};
const cost=async p=>{const r=(await api.find('Products','TEST UAT MRP '+p,['Name','Cost','On Hand'])).find(x=>x.Name==='TEST UAT MRP '+p); return p+' cost '+r.Cost+' on hand '+r['On Hand'];};
const D='ffd79ad9-1114-40d8-9b44-7ac288d67c5e', C='0e51a428-e31c-4212-a348-8ede7e028e48';
const LC1='bed5a652-601a-4fb8-b81c-12cc114b3efc';
const adj=async id=>(await api.related('Landed Costs',id,'Valuation Adjustments',['Product','Quantity','Original Value','Additional Landed Cost'])).map(a=>`${a.Product.replace('TEST UAT MRP ','')} ${+a.Quantity} orig ${a['Original Value']} + ${a['Additional Landed Cost']}`).join(' | ');
async function dash(){ await page.goto('https://www.nocoly.com/worksheet/6b2b88fd0463b3f6b07ef846',{waitUntil:'domcontentloaded'}); await slp(7000);
 const sc=await page.evaluateHandle(()=>[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+300&&e.clientHeight>500&&/auto|scroll/.test(getComputedStyle(e).overflowY)).pop()||document.scrollingElement);
 for(let i=0;i<6;i++){ await sc.evaluate((e,k)=>{e.scrollTop=k*700},i); await slp(1800);} 
 return page.evaluate(()=>[...document.querySelectorAll('.react-grid-item, .widgetContent, [class*=chartWrap]')].filter(e=>!e.parentElement.closest('.react-grid-item')).map(e=>e.innerText.replace(/\s*\n\s*/g,' ¦ ').trim()).filter(Boolean)); }
