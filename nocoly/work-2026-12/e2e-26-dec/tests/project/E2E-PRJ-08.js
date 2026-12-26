// ═══ part 1


// ═══ part 2


// ═══ part 3
// ═══ part 3
const M=S.names;
const poll=async(read,ok,n=30)=>{ let v; for(let i=0;i<n;i++){ v=await read(); if(ok(v)) break; await sleep(3000); } return v; };
const upd=async t=>(await api.related('Projects',S.shop,'Updates',['Title']).catch(async()=>api.find('Project Updates',t,['Title']))).find(x=>x.Title===t)?._rowid;
const status=(c,v)=>c.until('Projects',S.shop,{'Last progress':v},90).catch(e=>{ throw e; });
const newUpd=async(c,title,st,pr,start)=>{ await ems.open('Projects',T.need('shop'),'Projects'); await ems.press('New Update',{confirm:false}); const old=ems.cur; ems.cur=L.wsMeta('Project Updates'); try{
  
   const got={}; for(const f of ['Author','Date','Status','Progress','Description']) got[f]=String(await ems.value(f).catch(e=>'?'+e.message.slice(0,40))).replace(/\s+/g,' '); start(got);
   await ems.fill({'Title':title,'Status':st,'Progress':pr},{ws:'Project Updates'}); c.saved(title,await ems.submit()); } finally { ems.cur=old; } return poll(()=>upd(title),v=>v,15); };
const num=x=>Number(String(x??'').replace(/[^\d.]/g,''));
await T.step(7, async c=>{ if(!S.w1) S.w1=await newUpd(c,M.w1,'At Risk',40,g=>{ c.ok('starts with Travis, today, On Track',/Travis/.test(g.Author)&&/26\/12\/2026|2026-12-26/.test(g.Date)&&/On Track/.test(g.Status),JSON.stringify(g).slice(0,200)); c.ok('text with Summary, Activities, Milestones',/Summary.*Activities.*Milestones/i.test(g.Description),g.Description.slice(0,250)); });
 await c.until('Project Updates',T.need('w1'),{'Task Count':4,'Closed Task Count':1,'Closed Task Percentage':v=>num(v)===25,'Status':'At Risk','Progress':40},90); await c.until('Projects',S.shop,{'Status':'At Risk'},90); },{limit:400});
await T.step(8, async c=>{ await ems.open('Project Updates',T.need('w1'),'All'); const r=await ems.edit('Project Updates',S.w1,{'Progress':150},'All'); c.refused('150',r,/100/); await ems.discard().catch(()=>{}); await c.rec('Project Updates',S.w1,{'Progress':40}); },{limit:200});
await T.step(9, async c=>{ if(!S.w2) S.w2=await newUpd(c,M.w2,'On Track',55,g=>{ c.ok('starts from the last update: At Risk, 40',/At Risk/.test(g.Status)&&num(g.Progress)===40,JSON.stringify([g.Status,g.Progress])); }); T.need('w2'); await c.until('Projects',S.shop,{'Status':'On Track'},90); },{limit:400});
await T.step(10, async c=>{ await ems.open('Project Updates',T.need('w2'),'All'); c.saved('Off Track',await ems.edit('Project Updates',S.w2,{'Status':'Off Track'},'All')); await c.until('Projects',S.shop,{'Status':'Off Track'},90);
 await ems.list('Project Updates','By Status'); await ems.listRows(M.w2); await sleep(3000); const cols=ems.page.locator('.boardDataRecordListWrap'); let where=[]; for(let i=0;i<await cols.count();i++){ const w=cols.nth(i); await w.scrollIntoViewIfNeeded().catch(()=>{}); await sleep(700); if(await w.locator('.boardDataRecordItemWrap .titleText').filter({hasText:M.w2}).count()) where.push((await w.locator('.boardTitle').first().innerText()).trim()); } c.ok('column Off Track',where.length===1&&/Off Track/.test(where[0]),where.join(';'));
 await ems.list('Project Updates','My Updates'); await ems.listRows(M.w1.split(' ').slice(0,3).join(' ')); await sleep(2500); const rows=(await ems.listRows()).map(x=>x.Title).filter(t=>t===M.w1||t===M.w2); c.eq('My Updates, newest first',rows.join(' < '),`${M.w2} < ${M.w1}`); },{limit:300});
await T.step(11, async c=>{ const del=async id=>{ await ems.open('Project Updates',id,'All'); const p=ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText:/^\s*Delete\s*$/}).last().click({timeout:8000});
   const w=p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout:10000}); await w.locator('button, .Button').filter({hasText:/^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900,8000); };
 if(!S.d2){ await del(T.need('w2')); S.d2=true; } await c.until('Projects',S.shop,{'Status':'At Risk'},90); if(!S.d1){ await sleep(6000); await del(T.need('w1')); S.d1=true; } await c.until('Projects',S.shop,{'Status':'Set Status'},90); },{limit:300});

// ═══ part 4
const M=S.names;
const poll=async(read,ok,n=30)=>{ let v; for(let i=0;i<n;i++){ v=await read(); if(ok(v)) break; await sleep(3000); } return v; };
const upd=async t=>(await api.related('Projects',S.shop,'Updates',['Title']).catch(async()=>api.find('Project Updates',t,['Title']))).find(x=>x.Title===t)?._rowid;
const status=(c,v)=>c.until('Projects',S.shop,{'Last progress':v},90).catch(e=>{ throw e; });
const newUpd=async(c,title,st,pr,start)=>{ await ems.open('Projects',T.need('shop'),'Projects'); await ems.press('New Update',{confirm:false}); const old=ems.cur; ems.cur=L.wsMeta('Project Updates'); try{
   const clear=ems.page.locator('.hap-modal:visible, .mdModal:visible').last().getByText('Clear',{exact:true}); if(await clear.count()){ await clear.first().click(); await sleep(2500); }
   const got={}; for(const f of ['Author','Date','Status','Progress','Description']) got[f]=String(await ems.value(f).catch(e=>'?'+e.message.slice(0,40))).replace(/\s+/g,' '); start(got);
   await ems.fill({'Title':title,'Status':st,'Progress':pr},{ws:'Project Updates'}); c.saved(title,await ems.submit()); } finally { ems.cur=old; } return poll(()=>upd(title),v=>v,15); };
const num=x=>Number(String(x??'').replace(/[^\d.]/g,''));
await T.step(7, async c=>{ if(!S.w1) S.w1=await newUpd(c,M.w1,'At Risk',40,g=>{ c.ok('starts with Travis, today, On Track',/Travis/.test(g.Author)&&/26\/12\/2026|2026-12-26/.test(g.Date)&&/On Track/.test(g.Status),JSON.stringify(g).slice(0,200)); c.ok('text with Summary, Activities, Milestones',/Summary.*Activities.*Milestones/i.test(g.Description),g.Description.slice(0,250)); });
 await c.until('Project Updates',T.need('w1'),{'Task Count':4,'Closed Task Count':1,'Closed Task Percentage':v=>num(v)===25,'Status':'At Risk','Progress':40},90); await c.until('Projects',S.shop,{'Status':'At Risk'},90); },{limit:400});
await T.step(8, async c=>{ await ems.open('Project Updates',T.need('w1'),'All'); const r=await ems.edit('Project Updates',S.w1,{'Progress':150},'All'); c.refused('150',r,/100/); await ems.discard().catch(()=>{}); await c.rec('Project Updates',S.w1,{'Progress':40}); },{limit:200});
await T.step(9, async c=>{ if(!S.w2) S.w2=await newUpd(c,M.w2,'On Track',55,g=>{ c.ok('starts from the last update: At Risk, 40',/At Risk/.test(g.Status)&&num(g.Progress)===40,JSON.stringify([g.Status,g.Progress])); }); T.need('w2'); await c.until('Projects',S.shop,{'Status':'On Track'},90); },{limit:400});
await T.step(10, async c=>{ await ems.open('Project Updates',T.need('w2'),'All'); c.saved('Off Track',await ems.edit('Project Updates',S.w2,{'Status':'Off Track'},'All')); await c.until('Projects',S.shop,{'Status':'Off Track'},90);
 await ems.list('Project Updates','By Status'); await ems.listRows(M.w2); await sleep(3000); const cols=ems.page.locator('.boardDataRecordListWrap'); let where=[]; for(let i=0;i<await cols.count();i++){ const w=cols.nth(i); await w.scrollIntoViewIfNeeded().catch(()=>{}); await sleep(700); if(await w.locator('.boardDataRecordItemWrap .titleText').filter({hasText:M.w2}).count()) where.push((await w.locator('.boardTitle').first().innerText()).trim()); } c.ok('column Off Track',where.length===1&&/Off Track/.test(where[0]),where.join(';'));
 await ems.list('Project Updates','My Updates'); await ems.listRows(M.w1.split(' ').slice(0,3).join(' ')); await sleep(2500); const rows=(await ems.listRows()).map(x=>x.Title).filter(t=>t===M.w1||t===M.w2); c.eq('My Updates, newest first',rows.join(' < '),`${M.w2} < ${M.w1}`); },{limit:300});
await T.step(11, async c=>{ const del=async id=>{ await ems.open('Project Updates',id,'All'); const p=ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText:/^\s*Delete\s*$/}).last().click({timeout:8000});
   const w=p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout:10000}); await w.locator('button, .Button').filter({hasText:/^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900,8000); };
 if(!S.d2){ await del(T.need('w2')); S.d2=true; } await c.until('Projects',S.shop,{'Status':'At Risk'},90); if(!S.d1){ await sleep(6000); await del(T.need('w1')); S.d1=true; } await c.until('Projects',S.shop,{'Status':'Set Status'},90); },{limit:300});
