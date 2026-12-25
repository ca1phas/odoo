const NOW = () => new Date(Date.now()+8*3600e3).toISOString().slice(0,19).replace('T',' ');
const P = n => 'TEST UAT MRP ' + n;
const n2 = x => x===undefined||x===''||x===null ? '-' : String(+x);
async function mo(ref){ // compact order
  const w = /^[0-9a-f]{8}-/.test(ref) ? null : (await api.find('Manufacturing Orders', ref, ['Reference','Source'])).find(r=>r.Reference===ref||r.Source===ref);
  const id = w ? w._rowid : ref;
  const o = await api.get('Manufacturing Orders', id, ['Reference','State','MO Readiness','Quantity To Produce','Quantity Producing','Components Transfer','Finished Products Transfer','By-Products Transfer','Backorder of','End']);
  const c = await api.related('Manufacturing Orders', id, 'Components', ['Product','To Consume','Quantity','Unit','Status']).catch(e=>[]);
  const wo = await api.related('Manufacturing Orders', id, 'Work Orders', ['Work Order','Status','Expected Duration','Real Duration']).catch(e=>[]);
  o.id=id; o.comp = c.map(x=>`${x.Product.replace('TEST UAT MRP ','')} ${n2(x['To Consume'])}/${n2(x.Quantity)} ${x.Unit} ${x.Status||'no move'}`).join('; ');
  o.wo = wo.map(x=>`${x['Work Order']} ${x.Status} ${n2(x['Expected Duration'])}/${n2(x['Real Duration'])}`).join('; ');
  o.txt = `${o.Reference} ${o.State}, ${o['MO Readiness']||'no readiness'}, qty ${n2(o['Quantity To Produce'])}; ${o.comp}; WO: ${o.wo||'none'}`;
  o.compIds=c; o.woIds=wo; return o; }
async function stock(names){ const out=[]; for (const n of names){ const rs=await api.find('Stock', P(n), ['Product','Location','On Hand','Free To Use','Reserved','Lot/Serial Number']);
  out.push(n+': '+(rs.filter(r=>r.Product===P(n) && !/Vendors|Production|Customers|adjust/i.test(r.Location) && (+r['On Hand']||+r.Reserved)).map(r=>`${r.Location} ${n2(r['On Hand'])} free ${n2(r['Free To Use'])} res ${n2(r.Reserved)}`+(r['Lot/Serial Number']?' '+r['Lot/Serial Number']:'')).join(' + ')||'none')); } return out.join(' | '); }
const PARTS=['Table Top','Table Leg','Screw','Varnish','Dining Table','Offcut Board'];
async function tr(ref){ const w=(await api.find('Transfer',ref,['Reference','Status'])).find(r=>r.Reference===ref); if(!w) return ref+' not found'; const m=await api.related('Transfer',w._rowid,'Operations',['Product','Demand','Quantity','Unit','Status']); return `${ref} ${w.Status}: `+m.map(x=>`${x.Product.replace('TEST UAT MRP ','')} ${n2(x.Demand)}/${n2(x.Quantity)} ${x.Unit} ${x.Status}`).join('; '); }
async function until(f, ok, secs=45){ const t=Date.now(); let v; while(Date.now()-t<secs*1000){ v=await f(); if(ok(v)) return v; await sleep(2500);} return v; }
const short = r => JSON.stringify(r).slice(0,420);
async function receive(src, lines){ // receipt by the screen: returns row id
  await ems.startNew('Transfer','Receipts'); await ems.fill({'Operation Type':'Shah Alam: Receipts'}); await sleep(1500);
  await ems.fill({'Source Document':src}); 
  for (const [p,q] of lines) await ems.addRow('Operations',{'Product':P(p),'Demand':q});
  const r=await ems.submit(); return r; }
async function pressT(id, btns, want='Done'){ for (const b of btns){ await ems.open('Transfer', id, 'All Transfers'); const x=await ems.press(b,{confirm:true}); if((x.errors||[]).length) log(b+' '+short(x)); await until(()=>api.get('Transfer',id,['Status']), v=>v.Status!==(b==='Mark as To Do'?'Draft':'zz') && (b!=='Validate'||v.Status===want), 40);} return (await api.get('Transfer',id,['Status'])).Status; }
async function pressM(id, b, opt={confirm:true}){ await ems.open('Manufacturing Orders', id, 'Manufacturing Orders'); const x=await ems.press(b,opt); return x; }
async function stateIs(id, st, secs=60){ return (await until(()=>api.get('Manufacturing Orders',id,['State']), v=>[].concat(st).includes(v.State), secs)).State; }
async function wct(o){ const out=[]; for (const w of o.woIds){ const t=await api.related('Work Orders',w._rowid,'Time',['Duration','Loss Reason','Start Date','End Date']); out.push(w['Work Order']+': '+(t.map(x=>`${n2(x.Duration)} min ${x['Loss Reason']||''} ${x['End Date']?'closed':'OPEN'}`).join(' + ')||'no line')); } return out.join(' | '); }
async function newMO(src, qty, over={}){ await ems.startNew('Manufacturing Orders','Manufacturing Orders'); const v={'Product':P('Dining Table'),'Quantity To Produce':qty,'Source':src,...over}; const {['Operation Type']:ot,...rest}=v; if(ot){ await ems.fill({'Operation Type':ot}); await sleep(1500);} await ems.fill(rest); await sleep(2000); const r=await ems.submit(); return r; }
async function confirmMO(id, secs=60){ await pressM(id,'Confirm'); await stateIs(id,['Confirmed'],secs); return until(()=>mo(id), v=>v.comp && !/no move/.test(v.comp) && v['MO Readiness'], 40); }
async function notices(n=3, word=''){ // newest workflow notices of the signed-in user, read on screen
  const u=page.url(); await page.locator('.chat_workflow').first().click({force:true}).catch(()=>{}); await sleep(3500);
  const t=await page.evaluate(()=>{ const e=[...document.querySelectorAll('[class*=inbox i],[class*=ChatPanel]')].map(x=>x.innerText||'').sort((a,b)=>b.length-a.length)[0]||''; return e; });
  await page.goto(u,{waitUntil:"domcontentloaded",timeout:30000}).catch(()=>{}); await sleep(2000); const T=t.replace(/\n+/g,' ¶ '); const i=word?T.indexOf(word):0; return i<0?'(no "'+word+'") '+T.slice(0,300):T.slice(Math.max(0,i-60),i+350*n); }
async function idOf(src){ const r=(await api.find('Manufacturing Orders',src,['Reference','Source'])).filter(x=>x.Source===src||x.Reference===src); return r[0]&&r[0]._rowid; }
async function changeQ(id,q,secs=40){ await ems.open('Manufacturing Orders',id,'Manufacturing Orders'); const x=await ems.press('Change Quantity',{fill:{'New Quantity':q},confirm:true}); await until(()=>api.get('Manufacturing Orders',id,['Quantity To Produce']),v=>+v['Quantity To Produce']===q,secs); return x; }
async function bySrc(src){ return (await api.find('Manufacturing Orders',src,['Reference','State','Source','Backorder of','Quantity To Produce'])).filter(r=>r.Source===src); }
async function count(name, q){ // count a product in WH/Stock and apply (screen)
  let l=(await api.find('Stock',P(name),['Product','Location'])).find(r=>r.Product===P(name)&&r.Location==='WH/Stock'); let id=l&&l._rowid;
  if(!id){ await ems.startNew('Stock','Physical Inventory'); await ems.fill({'Product':P(name),'Location':'WH/Stock'}); const r=await ems.submit(); id=r.rowId; if(!r.ok) log(short(r)); await sleep(7000); }
  await ems.open('Stock',id,'Physical Inventory'); const x=await ems.press('Count',{fill:{'Counted':q},confirm:true}); await sleep(5000); await ems.open('Stock',id,'Physical Inventory'); const y=await ems.press('Apply',{confirm:true}); await until(()=>api.get('Stock',id,['On Hand']),v=>+v['On Hand']===q,40); return {id,m:x.messages,m2:y.messages}; }
const compId = (o,name)=> (o.compIds.find(x=>x.Product===P(name))||{})._rowid;
async function editComp(o,name,v){ await ems.open('Manufacturing Components',compId(o,name)); await ems.fill(v); const r=await ems.save().catch(e=>({err:String(e).slice(0,200)})); return {r, fe:await ems.formErrors()}; }
async function menu(){ // open the … menu of the open record, returns its items
  const c=page.locator('i[class*="icon-more_horiz"]:visible, i[class*="icon-task-point-more"]:visible'); const n=await c.count(); let best=null;
  for(let i=0;i<n;i++){ const b=await c.nth(i).boundingBox(); if(b&&b.y<140&&b.x>900&&b.x<1530&&(!best||b.x>best.b.x)) best={i,b}; }
  if(!best) return ['no menu icon']; await page.mouse.click(best.b.x+best.b.width/2,best.b.y+best.b.height/2); await sleep(1500);
  return page.evaluate(()=>[...new Set([...document.querySelectorAll('.hap-dropdown li, .ming.Menu .MenuItem, [role=menuitem]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim().split('\n')[0]).filter(Boolean))]); }
async function pick(label){ await page.locator('.hap-dropdown li:visible, .ming.Menu:visible .MenuItem, [role=menuitem]:visible').filter({hasText:new RegExp('^\\s*'+label)}).first().click(); await sleep(1500);
  const t=await page.evaluate(()=>[...document.querySelectorAll('.hap-modal, .mui-dialog, .hap-popover')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.replace(/\n+/g,' | ').slice(0,250)).join(' || ')); return t; }
changeQ = async function(id,q,secs=40){ await ems.open('Manufacturing Orders',id,'Manufacturing Orders'); for(let k=0;k<3;k++){ try{ const x=await ems.press('Change Quantity',{fill:{'New Quantity':q},confirm:true}); await until(()=>api.get('Manufacturing Orders',id,['Quantity To Produce']),v=>+v['Quantity To Produce']===q,secs); return x; }catch(e){ if(k===2) return {err:String(e).slice(0,250)}; await ems.reload(); await sleep(1500);} } }
