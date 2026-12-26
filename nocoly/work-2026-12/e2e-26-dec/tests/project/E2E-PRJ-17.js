// ═══ part 1
S.names=S.names||{p:T.name('Reporting'),late:T.name('Late one'),on:T.name('On time'),nod:T.name('No date'),p2:T.name('Burndown check'),priv:T.name('private then placed')}; const M=S.names;
const URL='/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3992e32e111d35848ca9/6b2b7e5612653931378f7077';
const CH=['Open tasks','Late tasks','Tasks done','Tasks by stage','Tasks by assignee','Tasks by deadline','Tasks by age','Burndown','Tasks of each project','Days in each stage'];
const got={}; const h=async r=>{ if(/report\/getData/i.test(r.url())){ const j=await r.json().catch(()=>null); if(j&&j.data&&j.data.name) got[j.data.name]=j.data; } };
const bottom=async()=>{ await ems.page.mouse.move(800,600); for(let i=0;i<50&&!CH.every(n=>got[n]);i++){ await ems.page.mouse.wheel(0,800); await sleep(1100); } await sleep(2000); };
const load=async()=>{ for(const k of Object.keys(got)) delete got[k]; ems.page.on('response',h); await ems.go(URL,true); for(let i=0;i<60&&!got['Open tasks'];i++) await sleep(700); await bottom(); ems.page.off('response',h); };
const nm=(d,k)=>{ for(const m of Object.values(d.valueMap||{})) if(m&&m[k]!==undefined) return String(m[k]); return String(k); };
const card=n=>Number(got[n]?.map?.[0]?.value?.[0]?.v||0);
const byStage=()=>{ const d=got['Tasks by stage'], o={}; for(const v of d?.map?.[0]?.value||[]){ const k=nm(d,v.x); o[k]=(o[k]||0)+Number(v.v||0); } return o; };
const burn=()=>{ const d=got['Burndown'], o={}; const dates=[...new Set((d?.map||[]).flatMap(m=>m.value.map(v=>v.x)))].sort(); const last=dates[dates.length-1]; for(const m of d?.map||[]){ const k=nm(d,m.key); o[k]=(o[k]||0)+m.value.reduce((a,v)=>a+Number(v.v||0),0); /* the chart accumulates: its last point is the sum of the days */ } return o; };
const pivot=(n,name,field)=>{ const d=got[n]; if(!d) return null; const xs=d.data.x.map(o=>({id:Object.keys(o)[0],v:Object.values(o)[0]})); const out={}; let rows=0; for(let i=0;i<(xs[0]?.v.length||0);i++){ const lab=xs.map(x=>String(((d.valueMap||{})[x.id]||{})[x.v[i]]??x.v[i])); if(name&&!lab.includes(name)) continue; rows++; for(const s of d.data.data.filter(z=>!z.summary_col)){ const k=lab[0]; out[k]=Math.round(((out[k]||0)+Number(s.data[i]||0))*100)/100; } } return out; };
const snap=async()=>{ await load(); const st=byStage(), b=burn(); const o={read:CH.filter(n=>got[n]).length,open:card('Open tasks'),late:card('Late tasks'),done:card('Tasks done'),New:st.New||0,IP:st['In Progress']||0,bNew:b.New||0,bIP:b['In Progress']||0,mine:Object.values(pivot('Tasks of each project',M.p)||{}).reduce((a,x)=>a+x,0),days:pivot('Days in each stage')}; return o; };
const short=o=>JSON.stringify(o).slice(0,420);
const diff=(c,a,b,want)=>{ for(const [k,v] of Object.entries(want)) c.eq(k+' changed by',b[k]-a[k],v); };
const net=async id=>(await api.find('Task Stage Changes',M.priv,['Stage','Change'],{where:{'Task':id}})).filter(l=>l.Stage==='New').reduce((a,l)=>a+Number(l.Change),0);
await T.step(1, async c=>{ /* a task that stands in New must stand in the Burndown: tried with an own private task that is then given a project (the log of stages is what the Burndown is drawn from) */
 if(!S.p2){ const r=await ems.create('Projects',{'Name':M.p2},'Projects'); c.saved('project for the check',r); S.p2=r.rowId; await sleep(8000); }
 if(!S.priv){ await ems.startNew('Tasks','Tasks'); await ems.fill({'Title':M.priv}); await sleep(2000); if(!String(await ems.value('Assignees')||'').length) await ems.fill({'Assignees':'Boon Hong Chai (Travis)'}); const r=await ems.submit(); c.saved('private task',r); S.priv=r.rowId; await sleep(15000); }
 if(!(await api.get('Tasks',S.priv,['Project'])).Project){ await ems.open('Tasks',S.priv,'All'); c.saved('given a project',await ems.edit('Tasks',S.priv,{'Project':M.p2},'All')); }
 await c.until('Tasks',S.priv,{'Project':M.p2,'Stage':/New/},60); let n=0; for(let i=0;i<20;i++){ n=await net(S.priv); if(n) break; await sleep(3000); } c.eq('the task standing in New is in the log the Burndown is drawn from',n,1);
 const a=await snap(); S.s1=a; c.saw(short(a)); c.eq('all charts read',a.read,10); c.ok('open, late, done shown',a.open>0&&a.late>=0&&a.done>0,short(a)); c.saw(`Burndown last point of New ${a.bNew}, open tasks in stage New ${a.New} (the Burndown counts finished tasks too)`); },{limit:400});
