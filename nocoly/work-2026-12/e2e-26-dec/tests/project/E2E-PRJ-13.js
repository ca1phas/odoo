// ═══ part 1
const B=T.from('E2E-PRJ-01'), N=B.names;
S.names=S.names||{p:T.name('Cleaning contract'),cup:T.name('Cupboards'),wk:T.name('Weekly check'),pic:T.name('Take pictures'),mon:T.name('Monthly report')}; const M=S.names;
const on=v=>/^(1|on|true|yes)$/i.test(String(v??''));
const st=id=>api.get('Tasks',id,['State','Recurrent','Repeat Every','Repeat Unit','Until','End Date','Parent Task']);
await T.step(1, async c=>{ if(!S.p){ const r=await ems.create('Projects',{'Name':M.p,'Customer':N.customer,'Recurring Tasks':'on'},'Projects'); c.saved('project',r); S.p=r.rowId; } await c.until('Projects',S.p,{'Analytic Account':v=>String(v).length>0},90);
 if(!S.cup){ const r=await ems.create('Tasks',{'Title':M.cup,'Project':M.p},'Tasks'); c.saved('cupboards',r); S.cup=r.rowId; }
 if(!S.wk){ const r=await ems.create('Tasks',{'Title':M.wk,'Project':M.p,'Deadline':T.day(2)+' 09:00','Priority':'High priority','Allocated Time':2},'Tasks'); c.saved('weekly',r); S.wk=r.rowId; }
 if(!S.pic){ await ems.open('Tasks',S.wk,'All'); c.saved('sub-task',await ems.addRow('Sub-tasks',{'Title':M.pic,'Deadline':T.day(2)+' 12:00'})); for(let i=0;i<20&&!S.pic;i++){ await sleep(2000); S.pic=(await api.related('Tasks',S.wk,'Sub-tasks',['Title'])).find(x=>x.Title===M.pic)?._rowid; } }
 await c.until('Tasks',T.need('pic'),{'Deadline':v=>String(v).startsWith(T.day(2)+' 12:00')},30);
 await ems.open('Tasks',S.wk,'All'); c.ok('Recurrent is offered',await ems.visible('Recurrent'),'hidden');
 if(!on((await st(S.wk)).Recurrent)){ await ems.fill({'Recurrent':'on'}).catch(async()=>{ await ems.edit('Tasks',S.wk,{'Recurrent':'on'},'All'); }); await sleep(2500);
  const v={}; for(const f of ['Repeat Every','Repeat Unit','Until']){ v[f]=await ems.value(f); v[f+' req']=(await ems.state(f)).required; } c.saw('after tick '+JSON.stringify(v));
  c.ok('1 / Weeks / Forever filled',String(v['Repeat Every'])==='1'&&/Weeks/.test(v['Repeat Unit'])&&/Forever/.test(v.Until),JSON.stringify(v)); c.ok('all three required',v['Repeat Every req']&&v['Repeat Unit req']&&v['Until req'],JSON.stringify(v));
  const r=await ems.save(); c.saved('tick',r); }
 await sleep(5000); await c.rec('Tasks',S.wk,{'Recurrent':on,'Repeat Every':1,'Repeat Unit':'Weeks','Until':'Forever'}); },{limit:400});
await T.step(2, async c=>{ await ems.open('Tasks',T.need('wk'),'All'); const r=await ems.edit('Tasks',S.wk,{'Repeat Every':0},'All'); c.refused('zero',r,/interval should be greater than 0/i); await ems.discard().catch(()=>{}); await c.rec('Tasks',S.wk,{'Repeat Every':1}); });
await T.step(3, async c=>{ await ems.open('Tasks',T.need('wk'),'All'); const r=await ems.edit('Tasks',S.wk,{'Until':'Until','End Date':T.day(-1)},'All'); c.refused('end in the past',r,/end date should be in the future/i); await ems.discard().catch(()=>{}); await c.rec('Tasks',S.wk,{'Repeat Every':1}); });
await T.step(4, async c=>{ await ems.open('Tasks',T.need('wk'),'All'); c.saved('end date',await ems.edit('Tasks',S.wk,{'Until':'Until','End Date':T.day(12)},'All')); await c.until('Tasks',S.wk,{'Until':'Until','End Date':T.day(12)},30);
 await ems.open('Tasks',S.wk,'All'); const r=await ems.edit('Tasks',S.wk,{'Parent Task':M.cup},'All'); c.saw('parent answer '+JSON.stringify([r.ok,r.errors,r.messages]).slice(0,250)); c.refused('parent refused',r,/cannot convert this task into a sub-task because it is recurrent/i); await ems.discard().catch(()=>{}); await sleep(12000); await c.rec('Tasks',S.wk,{'Parent Task':''}); },{limit:300});

// ═══ part 2
const M=S.names;
const on=v=>/^(1|on|true|yes)$/i.test(String(v??''));
const F=['Title','Project','Deadline','Allocated Time','Stage','State','Priority','Time Spent','Recurrent','End Date','Next Task','Parent Task'];
const all=async t=>(await api.find('Tasks',t,['Title','Deadline','Project'])).filter(x=>x.Title===t&&String(x.Project).includes(M.p));
const series=async (t,old,secs=90)=>{ for(const t0=Date.now();;await sleep(4000)){ const l=(await all(t)).filter(x=>!old.includes(x._rowid)); if(l.length||Date.now()-t0>secs*1000) return l; } };
const done=async(id,state)=>{ await ems.open('Tasks',id,'All'); const r=await ems.edit('Tasks',id,{'State':state},'All'); return r; };
await T.step(5, async c=>{ const id=T.need('wk'); if((await api.get('Tasks',id,['State'])).State!=='Done'){ await ems.open('Tasks',id,'All'); c.saved('stage',await ems.edit('Tasks',id,{'Stage':'In Progress'},'All')); await c.until('Tasks',id,{'Stage':/In Progress/},30); await sleep(8000); c.saved('done',await done(id,'Done')); }
 const l=await series(M.wk,[id]); c.eq('one new weekly check',l.length,1); S.wk2=l[0]?._rowid;
 await c.until('Tasks',T.need('wk2'),{'Deadline':v=>String(v).startsWith(T.day(9)+' 09:00'),'Allocated Time':2,'Stage':/New/,'State':'In Progress','Priority':'Low priority','Time Spent':v=>!Number(v),'Recurrent':on},60);
 let sub=[]; for(let i=0;i<15&&!sub.length;i++){ await sleep(3000); sub=await api.related('Tasks',S.wk2,'Sub-tasks',['Title','Deadline']); } c.eq('its sub-task',sub.map(x=>x.Title).join(';'),M.pic); S.pic2=sub[0]?._rowid; c.ok('sub-task is a new record',S.pic2&&S.pic2!==S.pic,S.pic2);
 if(S.pic2) await c.until('Tasks',S.pic2,{'Deadline':v=>String(v).startsWith(T.day(9)+' 12:00')},30);
 await c.until('Tasks',id,{'Next Task':v=>String(v).includes(M.wk)},30); },{limit:400});
await T.step(6, async c=>{ const id=T.need('wk2'); if((await api.get('Tasks',id,['State'])).State!=='Done'){ c.saved('done',await done(id,'Done')); } await sleep(70000); c.eq('weekly checks in the project',(await all(M.wk)).length,2); await c.rec('Tasks',id,{'State':'Done','Next Task':''}); },{limit:300});
await T.step(7, async c=>{ if(!S.mon){ const r=await ems.create('Tasks',{'Title':M.mon,'Project':M.p,'Deadline':'2027-01-31 09:00','Recurrent':'on'},'Tasks'); c.saved('monthly',r); S.mon=r.rowId; } await sleep(6000);
 await ems.open('Tasks',S.mon,'All'); const v=await api.get('Tasks',S.mon,['Repeat Unit']); if(v['Repeat Unit']!=='Months') c.saved('months',await ems.edit('Tasks',S.mon,{'Repeat Every':1,'Repeat Unit':'Months','Until':'Forever'},'All'));
 await c.until('Tasks',S.mon,{'Repeat Every':1,'Repeat Unit':'Months','Until':'Forever','Recurrent':on},30); await sleep(5000); if((await api.get('Tasks',S.mon,['State'])).State!=='Cancelled') c.saved('cancel',await done(S.mon,'Cancelled'));
 const l=await series(M.mon,[S.mon]); c.eq('one next report',l.length,1); S.mon2=l[0]?._rowid; await c.until('Tasks',T.need('mon2'),{'Deadline':v=>String(v).startsWith('2027-02-28 09:00'),'Recurrent':on},30); },{limit:400});
await T.step(8, async c=>{ T.need('mon2'); c.saved('reopen',await done(S.mon,'In Progress')); await c.until('Tasks',S.mon,{'State':'In Progress'},30); await sleep(8000); c.saved('cancel again',await done(S.mon,'Cancelled')); await c.until('Tasks',S.mon,{'State':'Cancelled'},30); await sleep(60000); const l=await all(M.mon); c.eq('monthly reports: the old and one for February',l.length,2); c.eq('due 2027-02-28',l.filter(x=>String(x.Deadline).startsWith('2027-02-28')).length,1); },{limit:400});
await T.step(9, async c=>{ const id=T.need('mon2'); await ems.open('Projects',T.need('p'),'Projects'); c.saved('untick',await ems.edit('Projects',S.p,{'Recurring Tasks':'off'},'Projects')); await c.until('Tasks',id,{'Recurrent':v=>!on(v)},90);
 await ems.open('Tasks',id,'All'); c.ok('Recurrent not offered or off',!(await ems.visible('Recurrent'))||!on(await ems.value('Recurrent')),'ticked'); if((await api.get('Tasks',id,['State'])).State!=='Done') c.saved('done',await done(id,'Done')); await sleep(70000); c.eq('monthly reports',(await all(M.mon)).length,2); },{limit:400});
