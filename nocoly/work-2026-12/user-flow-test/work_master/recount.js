// read-only: recount the figures shown on contacts from the documents behind them
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const W={Contacts:'6aa8a3b34a22ad87b728c4fe',Orders:'6ab09897e43d174ab3752d7b',Invoices:'6aa90facf363582dd37a62f7',Leads:'6aad111de43d174ab374fb5f',PO:'6b1fa8816833155b66a6260a'};
async function all(id){ let out=[],p=1; for(;;){ const d=await api.call('Worksheet/GetFilterRows',{worksheetId:id,viewId:id,appId:APP,searchType:1,status:1,pageSize:200,pageIndex:p,keyWords:'',filterControls:[],sortControls:[{controlId:'ctime',datatype:16,isAsc:false}],isGetWorksheet:false}); const r=d.data||[]; out=out.concat(r); if(r.length<200||p>15) break; p++; } return out; }
const [cc,oo,ii,ll,pp]=await Promise.all([all(W.Contacts),all(W.Orders),all(W.Invoices),all(W.Leads),all(W.PO)]);
log(['contacts',cc.length,'orders',oo.length,'invoices',ii.length,'leads',ll.length,'POs',pp.length].join(' '));
const sid=v=>{ try { const a=JSON.parse(v||'[]'); return a[0]&&a[0].sid; } catch(e){ return null; } };
const F={name:'6aa8e4544a73a3142152d665',company:'6aa8a452f363582dd37a50db',so:'6b2af17aee32e0febcf08f01',opp:'6b2af17aee32e0febcf08f02',inv:'6b2af17aee32e0febcf08f06',po:'6b2af17aee32e0febcf08f04',vb:'6b2af17aee32e0febcf08f05'};
const by={}; for(const c of cc) by[c.rowid]={n:c[F.name],p:sid(c[F.company]),so:0,opp:0,inv:0,unt:0,po:0,vb:0,row:c};
const add=(id,k,v)=>{ const c=by[id]; if(!c) return; c[k]+=v; if(c.p&&by[c.p]) by[c.p][k]+=v; };
for(const o of oo) if(o['6ab0e7dee43d174ab3753a3d']!=='1') add(sid(o['6ab0a141805aef703286cf80']),'so',1);
for(const l of ll) add(sid(l['6aad117a805aef703286ac4d']),'opp',1);
for(const x of pp) add(sid(x['6b1fa881a62994a5e39a2c22']),'po',1);
const opt=(ws,c)=>{ return null; };
return {C:cc.length, sampleOrder:oo[0]&&Object.keys(oo[0]).length, types:[...new Set(ii.map(i=>i['6aa9f847e54d2a34fa4dfeee']))], st:[...new Set(ii.map(i=>i['6aa9f847e54d2a34fa4dfeef']))],
 diffs:Object.values(by).map(c=>({n:c.n,so:[c.so,+c.row[F.so]||0],opp:[c.opp,+c.row[F.opp]||0],po:[c.po,+c.row[F.po]||0]})).filter(d=>d.so[0]!==d.so[1]||d.opp[0]!==d.opp[1]||d.po[0]!==d.po[1])};
