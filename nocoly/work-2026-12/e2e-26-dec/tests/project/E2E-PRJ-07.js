// ═══ part 1


// ═══ part 2


// ═══ part 3
// ═══ part 3
const B=T.from('E2E-PRJ-01'), N=B.names, M=S.names;
const poll=async(read,ok,n=30)=>{ let v; for(let i=0;i<n;i++){ v=await read(); if(ok(v)) break; await sleep(3000); } return v; };
await T.step(10, async c=>{ if(!S.acc){ await ems.startNew('Products','Products'); await ems.fill({'Name':M.accept,'Sales':'on','Product Type':'Service','Unit':'Units','Sales Price':1000,'Sales Taxes':['8% S'],'Invoicing Policy':'Delivered quantities','Track Service':'Project Milestones','Create on Order':'Project & Task'}); const r=await ems.submit(); c.saved('service',r); S.acc=r.rowId; }
 await c.lines('Products',S.acc,'Variants',[{'Product':M.accept}],{secs:60});
 if(!S.o2){ await ems.startNew('Orders','Quotations & Orders'); await ems.fill({'Customer':N.customer,'Customer Reference':M.ref2}); await ems.addRow('Order Lines',{'Product':M.accept,'Quantity':1}); const r=await ems.submit(); c.saved('quotation',r); S.o2=r.rowId; }
 await c.until('Orders',S.o2,{'Total':1080},90); if((await api.get('Orders',S.o2,['Status'])).Status==='Quotation'){ await ems.open('Orders',S.o2); c.saved('Confirm',await ems.press('Confirm')); } await c.until('Orders',S.o2,{'Status':'Sales Order'},90);
 const pr=await poll(()=>api.related('Orders',S.o2,'Projects',['Name']),v=>v.length); c.eq('one project',pr.length,1); S.p2=pr[0]?._rowid;
 const t=await poll(()=>api.related('Projects',T.need('p2'),'Tasks',['Title']),v=>v.length); c.eq('one task',t.length,1); S.t2=t[0]?._rowid; c.eq('task title',t[0]?.Title,new RegExp(M.accept));
 const m=await poll(()=>api.related('Projects',S.p2,'Milestones',['Name','Quantity (%)','Sales Order Item']),v=>v.length); await sleep(15000); const m2=await api.related('Projects',S.p2,'Milestones',['Name','Quantity (%)','Sales Order Item']); c.eq('one milestone',m2.length,1); S.m2=m2[0]?._rowid; c.eq('milestone',`${m2[0]?.Name}|${Number(m2[0]?.['Quantity (%)'])}|${String(m2[0]?.['Sales Order Item']).includes(M.accept)}`,`${M.accept}|100|true`);
 await c.until('Projects',S.p2,{'Use Milestones':v=>/^(1|on|true)$/i.test(String(v))},60); await c.until('Tasks',T.need('t2'),{'Milestone':M.accept},60); },{limit:420});
await T.step(11, async c=>{ const set=async(v,q,day,inv)=>{ await ems.open('Milestones',T.need('m2'),'All'); c.saved('Reached '+v,await ems.edit('Milestones',S.m2,{'Reached':v},'All')); await c.until('Milestones',S.m2,{'Reached Date':day},60); await c.lines('Orders',S.o2,'Order Lines',[{'Product':M.accept,'Quantity Delivered':q}],{secs:90}); await c.until('Orders',S.o2,{'Invoice Status':inv},90); await sleep(6000); }; await set('on',1,T.day(0),'To Invoice'); await set('off',0,'','Nothing to Invoice'); await set('on',1,T.day(0),'To Invoice'); },{limit:500});
await T.step(12, async c=>{ if(!S.i3){ await ems.open('Orders',T.need('o2')); c.saved('Create Invoice',await ems.press('Create Invoice')); S.i3=(await poll(async()=>(await api.related('Orders',S.o2,'Invoices',[])).map(x=>x._rowid),v=>v.length))[0]; }
 await c.until('Invoices',T.need('i3'),{'Untaxed Amount':1000,'Tax':80,'Total':1080},90); if((await api.get('Invoices',S.i3,['Status'])).Status==='Draft'){ await sleep(6000); await ems.open('Invoices',S.i3); c.saved('Confirm',await ems.press('Confirm')); } await c.until('Invoices',S.i3,{'Status':'Posted'},120); await c.until('Orders',S.o2,{'Invoice Status':'Fully Invoiced'},90); },{limit:400});

// ═══ part 4
const B=T.from('E2E-PRJ-01'), N=B.names, F=T.from('E2E-PRJ-06'), K=F.names;
S.names=S.names||{golive:T.name('Go-live package'), ref:T.name('Package'), extra:T.name('Extra visit'), accept:T.name('Acceptance test'), ref2:T.name('Acceptance')}; const M=S.names;
const poll=async(read,ok,n=30)=>{ let v; for(let i=0;i<n;i++){ v=await read(); if(ok(v)) break; await sleep(3000); } return v; };
const miles=async p=>api.related('Projects',p,'Milestones',['Name','Sales Order Item','Quantity (%)','Quantity','Reached','Reached Date']);
const prod={'Name':M.golive,'Sales':'on','Product Type':'Service','Unit':'Units','Sales Price':5000,'Sales Taxes':['8% S'],'Invoicing Policy':'Ordered quantities','Track Service':'Project Milestones','Create on Order':'Project','Project Template':K.tpl};
await T.step(1, async c=>{ if(S.golive) return; await ems.startNew('Products','Products'); await ems.fill(prod); const r=await ems.submit(); c.refused('ordered quantities with milestones',r,/delivered/i); if(r.rowId) S.golive=r.rowId; await ems.cancelNew().catch(()=>{}); });
await T.step(2, async c=>{ if(!S.golive){ await ems.startNew('Products','Products'); await ems.fill({...prod,'Invoicing Policy':'Delivered quantities'}); const r=await ems.submit(); c.saved('service',r); S.golive=r.rowId; }
 await c.rec('Products',S.golive,{'Invoicing Policy':'Delivered quantities','Track Service':'Project Milestones','Create on Order':'Project','Project Template':K.tpl});
 await c.lines('Products',S.golive,'Variants',[{'Product':M.golive}],{secs:60}); });
await T.step(3, async c=>{ if(!S.o1){ await ems.startNew('Orders','Quotations & Orders'); await ems.fill({'Customer':N.customer,'Customer Reference':M.ref}); await ems.addRow('Order Lines',{'Product':M.golive,'Quantity':1}); const r=await ems.submit(); c.saved('quotation',r); S.o1=r.rowId; }
 await c.until('Orders',S.o1,{'Untaxed Amount':5000,'Tax':400,'Total':5400},90);
 if((await api.get('Orders',S.o1,['Status'])).Status==='Quotation'){ await ems.open('Orders',S.o1); c.saved('Confirm',await ems.press('Confirm')); } await c.until('Orders',S.o1,{'Status':'Sales Order'},90);
 const pr=await poll(()=>api.related('Orders',S.o1,'Projects',['Name']),v=>v.length); c.eq('one project',pr.length,1); S.p=pr[0]?._rowid;
 const t=await poll(()=>api.related('Projects',T.need('p'),'Tasks',['Title']),v=>v.length>=3); c.eq('three tasks',t.length,3);
 const m=await poll(()=>miles(S.p),v=>v.length>=2&&v.every(x=>x['Sales Order Item'])); await sleep(15000);
 await c.until('Projects',S.p,{'Allocated Time':30,'Start Date':T.day(0),'Customer':N.customer,'Sales Order Item':new RegExp(M.golive)},90);
 const m2=await miles(S.p); c.eq('two milestones with line and 50 %',m2.map(x=>`${x.Name}|${String(x['Sales Order Item']).includes(M.golive)}|${Number(x['Quantity (%)'])}`).sort().join(';'),[`${K.ready}|true|50`,`${K.keys}|true|50`].sort().join(';'));
 for(const x of m2) S[x.Name===K.ready?'ready':'keys']=x._rowid;
 for(const x of t){ const g=await api.get('Tasks',x._rowid,['Title','Customer','Sales Order Item']); c.ok('customer and line on '+g.Title,g.Customer===N.customer&&String(g['Sales Order Item']).includes(M.golive),`${g.Customer} / ${g['Sales Order Item']}`); if(g.Title===K.survey) S.survey=x._rowid; } },{limit:400});

// ═══ part 5
const B=T.from('E2E-PRJ-01'), N=B.names, K=T.from('E2E-PRJ-06').names, M=S.names;
const poll=async(read,ok,n=30)=>{ let v; for(let i=0;i<n;i++){ v=await read(); if(ok(v)) break; await sleep(3000); } return v; };
const line=async(secs,want,c,extra={})=>c.lines('Orders',S.o1,'Order Lines',[{'Product':M.golive,'Quantity Delivered':want,...extra}],{secs});
const invs=async()=>(await api.related('Orders',S.o1,'Invoices',[])).map(x=>x._rowid);
const bill=async(c,key,had)=>{ if(!S[key]){ await ems.open('Orders',S.o1); c.saved('Create Invoice',await ems.press('Create Invoice')); S[key]=(await poll(async()=>(await invs()).filter(x=>!had.includes(x)),v=>v.length))[0]; }
 await c.until('Invoices',T.need(key),{'Untaxed Amount':2500,'Tax':200,'Total':2700},90); if((await api.get('Invoices',S[key],['Status'])).Status==='Draft'){ await sleep(6000); await ems.open('Invoices',S[key]); c.saved('Confirm',await ems.press('Confirm')); } await c.until('Invoices',S[key],{'Status':'Posted'},120); };
await T.step(4, async c=>{ await ems.open('Milestones',T.need('ready'),'All'); c.saved('Reached',await ems.edit('Milestones',S.ready,{'Reached':'on'},'All')); await c.until('Milestones',S.ready,{'Reached Date':T.day(0)},60); await line(90,0.5,c); await c.until('Orders',S.o1,{'Invoice Status':'To Invoice'},90); await c.until('Projects',S.p,{'Milestones Reached':v=>/^50(\.0+)?\s*%?$/.test(String(v))},90); });
await T.step(5, async c=>{ await bill(c,'i1',[]); await c.until('Projects',S.p,{'Revenue':2500,'Still to Invoice':2700},150); },{limit:400});
await T.step(6, async c=>{ const d=T.name('survey on site'); const find=async()=>(await api.find('Analytic Lines',d,['Description'])).filter(x=>x.Description===d)[0]?._rowid;
 if(!S.h){ await ems.open('Tasks',T.need('survey'),'All'); c.saved('hours',await ems.addRow('Timesheets',{'Date':T.day(0),'Employee':N.engineer,'Description':d,'Quantity':2})); S.h=await poll(find,v=>v,20); }
 await c.until('Analytic Lines',T.need('h'),{'Amount':-80,'Invoice':'','Billed On':''},90); await c.until('Projects',S.p,{'Costs':80,'Margin':2420},150); await line(10,0.5,c); },{limit:300});
await T.step(7, async c=>{ await ems.open('Milestones',T.need('keys'),'All'); const r=await ems.edit('Milestones',S.keys,{'Quantity (%)':120},'All'); c.refused('120 %',r,/Quantity \(%\) must be from 0 to 100/i); await ems.discard().catch(()=>{}); await c.rec('Milestones',S.keys,{'Quantity (%)':50}); });
await T.step(8, async c=>{ if(!S.extra){ const r=await ems.create('Milestones',{'Name':M.extra,'Project':(await api.get('Projects',S.p,['Name'])).Name,'Sales Order Item':M.golive,'Quantity (%)':10,'Reached':'on'},'All'); c.saved('extra',r); S.extra=r.rowId; }
 await c.until('Milestones',S.extra,{'Quantity':0.1},90); await line(90,0.6,c);
 await ems.open('Milestones',S.extra,'All'); const p=ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText:/^\s*Delete\s*$/}).last().click({timeout:8000});
 const w=p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout:10000}); await w.locator('button, .Button').filter({hasText:/^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900,8000); await line(90,0.5,c); S.deleted=true; },{limit:400});
await T.step(9, async c=>{ await ems.open('Milestones',T.need('keys'),'All'); if((await api.get('Milestones',S.keys,['Reached'])).Reached!=='on') c.saved('Reached',await ems.edit('Milestones',S.keys,{'Reached':'on'},'All')); await line(90,1,c); await c.until('Orders',S.o1,{'Invoice Status':'To Invoice'},90); await bill(c,'i2',[T.need('i1')]); await c.until('Orders',S.o1,{'Invoice Status':'Fully Invoiced'},90); await c.until('Projects',S.p,{'Milestones Reached':v=>/^100(\.0+)?\s*%?$/.test(String(v)),'Revenue':5000,'Costs':80,'Margin':4920,'Still to Invoice':v=>Number(String(v||0).replace(/,/g,''))===0},150); },{limit:500});
