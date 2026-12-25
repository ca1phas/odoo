// read-only: total invoiced and vendor bills per contact, from the posted documents
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
async function all(id){ let out=[],p=1; for(;;){ const d=await api.call('Worksheet/GetFilterRows',{worksheetId:id,viewId:id,appId:APP,searchType:1,status:1,pageSize:200,pageIndex:p,keyWords:'',filterControls:[],sortControls:[{controlId:'ctime',datatype:16,isAsc:false}],isGetWorksheet:false}); const r=d.data||[]; out=out.concat(r); if(r.length<200||p>15) break; p++; } return out; }
const [cc,ii]=await Promise.all([all('6aa8a3b34a22ad87b728c4fe'),all('6aa90facf363582dd37a62f7')]);
const sid=v=>{ try { const a=JSON.parse(v||'[]'); return a[0]&&a[0].sid; } catch(e){ return null; } };
const by={}; for(const c of cc) by[c.rowid]={n:c['6aa8e4544a73a3142152d665'],p:sid(c['6aa8a452f363582dd37a50db']),t:0,u:0,vb:0,row:c};
const add=(id,k,v)=>{ const c=by[id]; if(!c) return; c[k]+=v; if(c.p&&by[c.p]) by[c.p][k]+=v; };
let posted=0,outOf=0;
for(const x of ii){ const ty=x['6aa9f847e54d2a34fa4dfeee']||'', st=x['6aa9f847e54d2a34fa4dfeef']||'', id=sid(x['6aa920d74a73a3142152e689']);
  if(/85e5899a|9811176a/.test(ty)) add(id,'vb',1);
  if(!/4524c691/.test(st)||!/af9b889e|eab71e3d/.test(ty)) continue;
  posted++; const cur=sid(x['6b2aa755bb0a1fd6d9c225bc']); const tot=+(cur?x['6b2aa755bb0a1fd6d9c225c2']:x['6aa9f847e54d2a34fa4dfef5'])||0, unt=+(cur?x['6b2aa755bb0a1fd6d9c225c0']:x['6aa9f847e54d2a34fa4dfef3'])||0; const s=/eab71e3d/.test(ty)?-1:1;
  if(!by[id]) outOf++; add(id,'t',s*Math.abs(tot)); add(id,'u',s*Math.abs(unt)); }
const r2=v=>Math.round(v*100)/100;
log('posted customer documents '+posted+', without a live contact '+outOf);
const L2=Object.values(by); const bad=L2.map(c=>({n:c.n,person:!!c.p,recount:r2(c.t),shown:r2(+c.row['6b2af17aee32e0febcf08f06']||0),untaxed:r2(c.u),bills:[c.vb,+c.row['6b2af17aee32e0febcf08f05']||0]})).filter(d=>Math.abs(d.recount-d.shown)>0.01||d.bills[0]!==d.bills[1]);
log('contacts with invoices '+L2.filter(c=>c.t).length+', differences '+bad.length); return bad.slice(0,40);
