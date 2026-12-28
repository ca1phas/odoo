// ═══ part 1
const B=T.from('E2E-PRJ-01'), N=B.names;
S.names=S.names||{old:T.name('Old site'),nw:T.name('New site'),hand:T.name('Handover'),racks:T.name('Order the racks'),sub:T.name('Place the rack order'),paint:T.name('Paint the hall'),stairs:T.name('Paint the stairs'),sweep:T.name('Sweep the yard'),h1:T.name('rack order hours'),h2:T.name('hall painting'),h3:T.name('hall painting today')}; const M=S.names;
const REV='TEST UAT PROJECT Review';
await T.step(1, async c=>{ if(!S.old){ const r=await ems.create('Projects',{'Name':M.old,'Customer':N.customer,'Use Milestones':'on'},'Projects'); c.saved('old',r); S.old=r.rowId; }
 await c.until('Projects',S.old,{'Analytic Account':v=>String(v).length>0},90);
 if(!String((await api.get('Projects',S.old,['Tasks Stages']))['Tasks Stages']).includes(REV)){ await sleep(5000); await ems.open('Projects',S.old,'Projects'); c.saved('stage added',await ems.edit('Projects',S.old,{'Tasks Stages':[REV]},'Projects')); }
 await c.until('Projects',S.old,{'Tasks Stages':v=>String(v).includes(REV)&&/New/.test(String(v))},30);
 if(!S.hand){ const r=await ems.create('Milestones',{'Name':M.hand,'Project':M.old,'Deadline':T.day(20)},'All'); c.saved('milestone',r); S.hand=r.rowId; }
 T.need('hand'); if(!S.nw){ const r=await ems.create('Projects',{'Name':M.nw},'Projects'); c.saved('new',r); S.nw=r.rowId; }
 await c.until('Projects',S.nw,{'Analytic Account':v=>String(v).length>0},90);
 if(!S.racks){ const r=await ems.create('Tasks',{'Title':M.racks,'Project':M.old,'Milestone':M.hand,'Stage':REV},'Tasks'); c.saved('racks',r); S.racks=r.rowId; }
 if(!S.sub){ await ems.open('Tasks',S.racks,'All'); c.saved('sub',await ems.addRow('Sub-tasks',{'Title':M.sub})); for(let i=0;i<20&&!S.sub;i++){ await sleep(2000); S.sub=(await api.related('Tasks',S.racks,'Sub-tasks',['Title'])).find(x=>x.Title===M.sub)?._rowid; } }
 if(!S.paint){ const r=await ems.create('Tasks',{'Title':M.paint,'Project':M.old},'Tasks'); c.saved('paint',r); S.paint=r.rowId; }
 await c.until('Projects',S.old,{'Task Count':3},90); await c.until('Tasks',T.need('sub'),{'Project':M.old,'Milestone':M.hand,'Customer':N.customer},60); await c.until('Tasks',S.racks,{'Stage':REV,'Milestone':M.hand,'Customer':N.customer},30);
 const a=(await api.get('Projects',S.old,['Analytic Account']))['Analytic Account'], b=(await api.get('Projects',S.nw,['Analytic Account']))['Analytic Account']; c.ok('two analytic accounts',a&&b&&a!==b,a+' / '+b); },{limit:400});
await T.step(2, async c=>{ for(const [k,t,d,emp,desc,q,am] of [['e1','sub',-1,N.engineer,M.h1,2,-80],['e2','paint',-1,N.consultant,M.h2,4.5,-270],['e3','paint',0,N.engineer,M.h3,4,-160]]){ if(!S[k]){ await ems.open('Tasks',T.need(t),'All'); c.saved(k,await ems.addRow('Timesheets',{'Date':T.day(d),'Employee':emp,'Description':desc,'Quantity':q})); for(let i=0;i<20&&!S[k];i++){ await sleep(3000); S[k]=(await api.find('Analytic Lines',desc,['Description'])).find(x=>x.Description===desc)?._rowid; } }
   await c.until('Analytic Lines',T.need(k),{'Amount':am},90); }
 await c.until('Projects',S.old,{'Time Spent':10.5,'Costs':510},150); },{limit:400});
await T.step(3, async c=>{ T.need('e3'); if((await api.get('Tasks',S.racks,['Project'])).Project!==M.nw){ await ems.open('Tasks',S.racks,'All'); c.saved('moved',await ems.edit('Tasks',S.racks,{'Project':M.nw},'All')); }
 await sleep(30000); for(const k of ['racks','sub']) await c.until('Tasks',T.need(k),{'Project':M.nw,'Milestone':'','Customer':N.customer},90); await c.until('Tasks',S.racks,{'Stage':/New/},60);
 await ems.open('Tasks',S.racks,'All'); await c.form({'Project':M.nw}); },{limit:400});
await T.step(4, async c=>{ T.need('e3'); await c.until('Projects',T.need('nw'),{'Task Count':2,'Time Spent':2,'Costs':80},150); await c.until('Projects',S.old,{'Task Count':1,'Time Spent':8.5,'Costs':430},150);
 const acc=(await api.get('Projects',S.nw,['Analytic Account']))['Analytic Account']; await c.until('Analytic Lines',S.e1,{'Project':M.nw,'Analytic Account':acc},60); },{limit:400});

// ═══ part 2
const M=S.names, B=T.from('E2E-PRJ-01'), N=B.names;
const line=id=>api.get('Analytic Lines',id,['Task','Project','Analytic Account','Quantity','Amount']);
const acc=async p=>(await api.get('Projects',p,['Analytic Account']))['Analytic Account'];
await T.step(5, async c=>{ await ems.open('Tasks',T.need('paint'),'All'); const r=await ems.edit('Tasks',S.paint,{'Project':''},'All'); c.refused('private with hours',r,/cannot be private because there are some timesheets linked to it/i); await ems.discard().catch(()=>{}); await sleep(10000); await c.rec('Tasks',S.paint,{'Project':M.old}); },{limit:240});
await T.step(6, async c=>{ if(!S.stairs){ const r=await ems.create('Tasks',{'Title':M.stairs,'Project':M.old},'Tasks'); c.saved('stairs',r); S.stairs=r.rowId; } await sleep(6000);
 if((await line(T.need('e2'))).Task!==M.stairs){ await ems.open('Analytic Lines',S.e2,'All'); c.saved('task changed',await ems.edit('Analytic Lines',S.e2,{'Task':M.stairs},'All')); }
 await c.until('Tasks',T.need('paint'),{'Time Spent':4},90); await c.until('Tasks',S.stairs,{'Time Spent':4.5},90); await sleep(10000); await c.until('Projects',S.old,{'Time Spent':8.5,'Costs':430},60); },{limit:300});
await T.step(7, async c=>{ if((await line(T.need('e2'))).Project!==M.nw){ await ems.open('Analytic Lines',S.e2,'All'); const r=await ems.edit('Analytic Lines',S.e2,{'Project':M.nw},'All'); c.saved('project changed',r); }
 await c.until('Analytic Lines',S.e2,{'Task':'','Project':M.nw,'Analytic Account':await acc(S.nw),'Amount':-270},90);
 await c.until('Projects',S.nw,{'Time Spent':6.5,'Costs':350},150); await c.until('Projects',S.old,{'Time Spent':4,'Costs':160},150); await c.until('Tasks',T.need('stairs'),{'Time Spent':v=>!Number(v)},90); },{limit:500});
await T.step(8, async c=>{ if(!S.sweep){ const r=await ems.create('Tasks',{'Title':M.sweep,'Project':M.nw},'Tasks'); c.saved('sweep',r); S.sweep=r.rowId; } await sleep(15000);
 if((await api.get('Tasks',S.sweep,['Project'])).Project===M.nw){ await c.rec('Tasks',S.sweep,{'Customer':''}); await ems.open('Tasks',S.sweep,'All'); c.saved('moved',await ems.edit('Tasks',S.sweep,{'Project':M.old},'All')); }
 await c.until('Tasks',S.sweep,{'Project':M.old,'Customer':N.customer},90); },{limit:300});
await T.step(9, async c=>{ const rows=await api.find('Task Stage Changes',M.racks,['Task Name','Project','Stage','Change','Days in the Stage','Date'],{where:{'Task':T.need('racks')}}); c.saw(JSON.stringify(rows.map(x=>[x.Project,x.Stage,x.Change,x['Days in the Stage']])).slice(0,600));
 const left=rows.filter(x=>x.Project===M.old&&/Review/.test(x.Stage)&&Number(x.Change)===-1), came=rows.filter(x=>x.Project===M.nw&&/New/.test(x.Stage)&&Number(x.Change)===1);
 c.ok('left Review in Old site, with days',left.length===1&&String(left[0]['Days in the Stage'])!=='',JSON.stringify(left).slice(0,200)); c.ok('entered New in New site',came.length===1,came.length);
 if(came[0]) S.log=came[0]._rowid; },{limit:200});
await T.step(10, async c=>{ T.need('log'); await ems.list('Task Stage Changes','Task Stage Changes'); await ems.listRows(M.racks); await sleep(2500); await ems.shot('log-list');
 let why=''; try{ await ems.startNew('Task Stage Changes','Task Stage Changes'); }catch(e){ why=e.message; } c.ok('no New button',!!why,'a new form opened'); c.saw(why.slice(0,200)); if(!why) await ems.cancelNew();
 await ems.open('Task Stage Changes',S.log,'All'); const v={}; for(const f of ['Task Name','Task','Project','Stage','Date','Change','Days in the Stage']){ const s=await ems.state(f); v[f]=s.readonly; } /* ems.state calls a closed text field open: it has a hidden textarea */ const box=(await ems.item('Task Name')).loc; v['Task Name']=await box.locator('.customFormItemControl .controlDisabled').count()>0; await ems.shot('log-rec'); c.ok('all fields closed',Object.values(v).every(x=>x),JSON.stringify(v)); },{limit:240});
