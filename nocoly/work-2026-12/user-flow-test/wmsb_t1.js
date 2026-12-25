const sl=sleep;
const SRC='TEST UAT WMSBV';
const J=(o,n=400)=>JSON.stringify(o,(k,v)=>k.startsWith&&(k==='_rowid'||k==='_created'||k==='_updated')?undefined:v).slice(0,n);
async function T(...a){ try{return await T0(...a);}catch(e){ log('retry',e.message.slice(0,80)); await ems.cancelNew().catch(()=>0); return await T0(...a);} }
async function T0(type,ops,extra={},todo=true){ // make a transfer
  await ems.startNew('Transfer'); await ems.fill({'Operation Type':type,...extra,'Source Document':extra['Source Document']||SRC});
  for(const o of ops) await ems.addRow('Operations',{'Product':o[0],'Demand':o[1]});
  const r=await ems.submit(); if(!r.rowId){log('NOT SAVED',J(r)); await ems.shot('notsaved'); return null;}
  if(todo){ await ems.open('Transfer',r.rowId); const p=await ems.press('Mark as To Do').catch(e=>({err:e.message.slice(0,200)})); if(p.err) log(p.err); }
  return r.rowId; }
const st=async id=>api.get('Transfer',id,['Reference','Status','Stock Validation Message']);
const LF=['Product','Lot/Serial Number','Lot/Serial Number Name','Quantity','From','To'];
const lines=async id=>{const r=await api.related("Transfer",id,"Detailed Operations"); const o=[]; for(const x of r) o.push(await api.get("Stock Move Lines",x._rowid,LF)); return o;};
async function V(id){ await ems.open('Transfer',id); const p=await ems.press('Validate').catch(e=>({err:e.message.slice(0,300)})); return {w:(p.window||'').slice(0,200),m:p.messages,e:p.errors||p.err}; }
async function dl(id){ await ems.open('Transfer',id); for(let i=0;i<20;i++){ const r=await ems.rows('Detailed Operations').catch(()=>[]); if(r.length) return r; await sleep(500);} return []; }
// open the i-th detailed line (table order) of a product from the transfer form, fill it, save, close
async function setLine(id,prod,i,vals){ await dl(id);
  const rows=await page.evaluate(p=>[...document.querySelectorAll('.control-val-6ac327555e337edf2bf1bfb8,[class*="row-id-"]')].filter(e=>e.innerText.includes(p)).map(e=>[(e.className.match(/row-id-([\w-]+)/)||[])[1],(e.className.match(/control-val-(\w+)/)||[])[1]]),prod);
  const ids=[]; const known=new Set((await api.related('Transfer',id,'Detailed Operations')).map(x=>x._rowid)); for(const [r] of rows) if(known.has(r)&&!ids.includes(r)) ids.push(r);
  if(!ids[i-1]) return 'no line '+J(rows);
  const cs=page.locator('.row-id-'+ids[i-1]); const n=await cs.count(); let done=false; for(let k=1;k<n&&!done;k++){ if(/^\d+(\.\d+)?$/.test((await cs.nth(k).innerText()).trim())){ await cs.nth(k).click(); done=true; } }
  await page.waitForSelector('.recordInfoModal, .hap-modal .recordInfoCon',{timeout:8000}); await ems.idle(500,5000);
  const b=await ems.fill(vals,{ws:'Stock Move Lines'}).catch(e=>({err:e.message.slice(0,200)})); const s=await ems.save().catch(e=>({err:e.message.slice(0,200)})); await sleep(300);
  await page.locator('.recordInfoModal:visible .hap-modal-close, .hap-modal:visible .hap-modal-close').last().click().catch(()=>{}); await sleep(500); return {b,s}; }
const LOT='Lots & Serial Numbers';
async function newest(ref){ const r=await api.find('Transfer',ref,['Reference','Status','Return Of','Backorder Of']); return r; }
const names=async()=> (await ems.buttons()).map(x=>x.name).join(',');
const CU={'Contact':'TEST QA Customer'}, SU={'Contact':'TEST UAT WMS Supplier'};
const rd=async(id,w='Ready',n=40)=>{await api.wait('Transfer',id,'Status',w,n).catch(()=>0); return J(await st(id));};
// validate a transfer and all that follow it
async function chain(id){ for(let n=0;n<4&&id;n++){ log('  ',await rd(id)); let l=[]; for(let i=0;i<20&&!l.length;i++){ l=await lines(id); if(!l.length) await sleep(1500);} log('  ',J(l.map(x=>[x.Product.slice(-6),x.Quantity,x.From,x.To]),400)); await V(id); log('  ',await rd(id,'Done',45)); let r=[]; for(let i=0;i<12&&!r.length;i++){ r=await api.related('Transfer',id,'Next Transfers'); if(!r.length) await sleep(1500);} id=r[0]&&r[0]._rowid; } }
async function ret(o){ await ems.open('Transfer',o); await ems.press('Create Return'); let r=[]; for(let i=0;i<25&&!r.length;i++){ r=await api.related('Transfer',o,'Returns'); if(!r.length) await sleep(1200);} return r[0]&&r[0]._rowid; }
async function SO(ls){ await ems.startNew('Orders'); await ems.fill({'Customer':'TEST UAT SALES Dealer'}); for(const x of ls) await ems.addRow('Order Lines',{'Product':x[0],'Quantity':x[1]}); await ems.tab('Other Info').catch(()=>0); const w=await ems.fill({'Warehouse':'TEST UAT WMS Main','Customer Reference':SRC}).catch(e=>e.message.slice(0,200)); log('wh',J(w,200)); const r=await ems.submit(); if(!r.rowId){log(J(r));return null;} await ems.open('Orders',r.rowId); await ems.press('Confirm').catch(e=>log(e.message.slice(0,200))); let d=[]; for(let i=0;i<30&&!d.length;i++){ d=await api.related('Orders',r.rowId,'Deliveries').catch(e=>{log(e.message.slice(0,200));return [1]}); if(!d.length) await sleep(1500);} return [r.rowId,d[0]._rowid]; }
const mv=async id=>{const o=[]; for(const x of await api.related('Transfer',id,'Operations')) o.push(Object.values(await api.get('Stock Moves',x._rowid,['Product','Demand','Quantity','Status'])).slice(0,4).join(' ')); return o.join(' | ');};
async function qty(o,p,q){ await ems.open('Orders',o); const rs=await ems.rows('Order Lines'); const i=rs.findIndex(x=>JSON.stringify(x).includes(p))+1; const a=await ems.editRow('Order Lines',i,{'Quantity':q}).catch(e=>e.message.slice(0,300)); const s=await ems.save().catch(e=>e.message.slice(0,200)); return J([a,s],250); }
async function mk(ws,v){ for(let i=0;;i++){ try{ return await ems.create(ws,v);}catch(e){ if(i>2||!/New button|does not offer/.test(e.message)) throw e; await ems.cancelNew().catch(()=>0); await sleep(3000);} } }
async function SC(v){ const r=await mk('Scrap',v); if(!r.rowId){log(J(r));return null;} await ems.open('Scrap',r.rowId); const p=await ems.press('Confirm').catch(e=>({err:e.message.slice(0,200)})); if(p.err) log(p.err); await api.wait('Scrap',r.rowId,'Status','Done',40).catch(()=>0); await sleep(20000); log(r.rowId,J(Object.entries(await api.get('Scrap',r.rowId)).filter(([k,v])=>v&&/Reference|Status|Message|Replen|Order/.test(k)),700)); return r.rowId; }
async function station(codes){ const s=await api.find('Barcode','TEST UAT WMSBV Three Steps',[]); await ems.open('Barcode',s[0]._rowid); await sleep(3000); const f=page.frames().find(f=>/freefield/.test(f.url())); const out=[]; for(const c of codes){ const i=f.locator('input[placeholder*="Scan"]').first(); await i.fill(c); await i.press('Enter'); await sleep(5000); out.push((await f.locator('body').innerText()).replace(/\s+/g,' ').slice(0,350)); } return {f,out}; }
async function N(ws){ for(let i=0;i<4;i++){ await ems.list(ws); try{ await page.waitForSelector('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]',{timeout:25000}); await ems.startNew(null); return true; }catch(e){ log('again',e.message.slice(0,60)); } } }
const MF=['Reference','State','MO Readiness','Components Transfer','Finished Products Transfer'];
async function MO(q){ await N('Manufacturing Orders'); await F({'Product':'TEST UAT WMSBV Seal'}); await sleep(2500); const b=await F({'Quantity To Produce':q,'Source':SRC}).catch(e=>e.message.slice(0,300)); const r=await ems.submit(); if(!r.rowId){ log(J(b,300),J(r)); await ems.shot('mo'); return null;} await ems.open('Manufacturing Orders',r.rowId); await ems.press('Confirm').catch(e=>log(e.message.slice(0,200))); await api.wait('Manufacturing Orders',r.rowId,'MO Readiness',v=>/Ready|Waiting/.test(v),50).catch(()=>0); log(r.rowId,J(await api.get('Manufacturing Orders',r.rowId,MF))); return r.rowId; }
async function F(v,o){ for(let i=0;;i++){ try{ return await ems.fill(v,o);}catch(e){ if(i>3||!/does not offer/.test(e.message)) throw e; await page.keyboard.press('Tab'); await page.mouse.click(700,12).catch(()=>0); await sleep(1500);} } }
const fin=async m=>{ const ft=(await api.get('Manufacturing Orders',m,MF))['Finished Products Transfer']; const r=await api.find('Transfer',ft,['Reference']); return r.find(x=>x.Reference===ft)._rowid; };
async function sn(m,n,q=1){ const t=await fin(m); await ems.open('Transfer',t); const r=await ems.addRow('Detailed Operations',{'Product':'TEST UAT WMSBV Seal','Quantity':q,'Lot/Serial Number Name':n}).catch(e=>e.message.slice(0,200)); await ems.save().catch(()=>0); return J(r,90); }
const ms=async m=>J(await api.get('Manufacturing Orders',m,MF))+' '+J(await api.related('Manufacturing Orders',m,'Component Moves',['Demand','Quantity','Status']));
async function PA(m,b='Produce All'){ await ems.open('Manufacturing Orders',m); const p=await ems.press(b).catch(e=>({err:e.message.slice(0,200)})); return J([p.window,p.messages,p.errors||p.err],400); }
const notice = async () => { await ems.list('Unbuild Orders'); await sl(1500); await ems.page.getByText('Message', { exact: false }).last().click(); await sl(2500); const t = await ems.page.evaluate(() => { const e = [...document.querySelectorAll('*')].filter(x => x.childElementCount && /^Workflow\s/.test((x.innerText || '').trim()) && /\d\d:\d\d/.test(x.innerText) && x.innerText.length < 900).pop(); return e ? e.innerText.replace(/\s+/g, ' ') : 'not found'; }); await ems.page.keyboard.press('Escape'); return t; };
const noticeOf = async word => { const u = ems.page; await u.locator('.chat_workflow').first().click({ force: true }); await sl(3500); const t = await u.evaluate(() => [...document.querySelectorAll('[class*=inbox i],[class*=ChatPanel]')].map(x => x.innerText || '').sort((a, b) => b.length - a.length)[0] || ''); await ems.list('Manufacturing Orders'); return t.split('\n').filter(l => l.includes(word)).slice(0, 4).join(' ¶ ') || 'no notice with ' + word; };
const now=()=>new Date(Date.now()+8*3600e3).toISOString().slice(11,19);
const id=await T('TEST UAT WMS Main: Receipts',[['TEST UAT WMSBV Cap',2]],{...SU,'Source Document':'TEST UAT WMSB kit parts'}); log(now(),J(await st(id)));
if(id){ log(await rd(id)); log(J(await V(id))); const w=await api.wait('Products','cd3ccf22-9c7d-4e1f-abec-cfdee303445e','On Hand','18.00',45); log(now(),'Cap',w.value,w.after); }
