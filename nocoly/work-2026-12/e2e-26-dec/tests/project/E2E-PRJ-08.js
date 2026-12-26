// ═══ part 1
// ═══ part 1
const B=T.from('E2E-PRJ-01'), N=B.names;
S.names=S.names||{shop:T.name('Shop opening'), permit:T.name('Permit'), shelves:T.name('Shelves'), offers:T.name('Compare three offers'), order:T.name('Place the order'), day:T.name('Opening day'), granted:T.name('Permit granted'), noproj:T.name('No project'), w1:T.name('week 1'), w2:T.name('week 2')}; const M=S.names;
const poll=async(read,ok,n=30)=>{ let v; for(let i=0;i<n;i++){ v=await read(); if(ok(v)) break; await sleep(3000); } return v; };
const addNew=async(tab,label,ws,values)=>{ if(tab) await ems.tab(tab); await ems.page.locator('button:visible, .ant-btn:visible').filter({hasText:new RegExp('^\\s*'+label+'\\s*$')}).last().click(); await sleep(2500); const old=ems.cur; ems.cur=L.wsMeta(ws); try{ await ems.fill(values); return await ems.submit(); } finally { ems.cur=old; } };
await T.step(1, async c=>{ if(!S.shop){ const r=await ems.create('Projects',{'Name':M.shop,'Customer':N.customer,'Allocated Time':40,'Use Milestones':'on'},'Projects'); c.saved('project',r); S.shop=r.rowId; }
 await c.until('Projects',S.shop,{'Analytic Account':v=>String(v).length>0},90);
 for(const k of ['permit','shelves']) if(!S[k]){ const r=await ems.create('Tasks',{'Title':M[k],'Project':M.shop},'Tasks'); c.saved(k,r); S[k]=r.rowId; }
 for(const k of ['offers','order']) if(!S[k]){ await ems.open('Tasks',S.shelves,'All'); c.saved(k,await ems.addRow('Sub-tasks',{'Title':M[k]})); await sleep(5000); S[k]=(await api.related('Tasks',S.shelves,'Sub-tasks',['Title'])).find(x=>x.Title===M[k])?._rowid; }
 await c.until('Projects',S.shop,{'Task Count':4,'Closed Task Count':0},90); for(const k of ['permit','shelves','offers','order']) await c.until('Tasks',T.need(k),{'Project':M.shop,'Stage':/New/},60); },{limit:420});
await T.step(2, async c=>{ for(const [k,n,d] of [['day',M.day,30],['granted',M.granted,5]]) if(!S[k]){ await ems.open('Projects',T.need('shop'),'Projects'); c.saved(k,await addNew('Milestones','Milestone','Milestones',{'Name':n,'Deadline':T.day(d)})); await sleep(3000); S[k]=(await api.related('Projects',S.shop,'Milestones',['Name'])).find(x=>x.Name===n)?._rowid; }
 await c.until('Projects',S.shop,{'Milestone Count':2,'Milestones Reached':v=>/^0(\.0+)?\s*%?$/.test(String(v))},90);
 await ems.list('Milestones','Milestones'); await ems.listRows(M.granted.split(' ').slice(0,3).join(' ')); await sleep(2000); const rows=(await ems.listRows()).map(x=>x.Name).filter(x=>x===M.granted||x===M.day); c.eq('earliest first',rows.join(' < '),`${M.granted} < ${M.day}`); },{limit:300});
await T.step(3, async c=>{ const pid=T.need('shop'); await ems.startNew('Milestones','Milestones'); await ems.fill({'Project':M.shop}); let r=await ems.submit(); c.refused('no name',r,/Name|required|fill/i); await ems.cancelNew();
 await ems.startNew('Milestones','Milestones'); await ems.fill({'Name':M.noproj}); r=await ems.submit(); c.refused('no project',r,/Project|required|fill/i); await ems.cancelNew(); c.eq('nothing stored',(await api.find('Milestones',M.noproj,['Name'])).filter(x=>x.Name===M.noproj).length,0); c.eq('still two',(await api.related('Projects',pid,'Milestones',['Name'])).length,2); });
