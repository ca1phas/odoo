// read-only: every product against its variants
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
async function all(id){ let out=[],p=1; for(;;){ const d=await api.call('Worksheet/GetFilterRows',{worksheetId:id,viewId:id,appId:APP,searchType:1,status:1,pageSize:200,pageIndex:p,keyWords:'',filterControls:[],sortControls:[{controlId:'ctime',datatype:16,isAsc:false}],isGetWorksheet:false}); const r=d.data||[]; out=out.concat(r); if(r.length<200||p>15) break; p++; } return out; }
const [pr,va]=await Promise.all([all('6aa8ea0c4a22ad87b728cf0b'),all('6aa90c161204328eb1af1b82')]);
const sid=v=>{ try { const a=JSON.parse(v||'[]'); return a[0]&&a[0].sid; } catch(e){ return null; } };
const A='6aa8ea161204328eb1af1021',VA='6aa90c69f363582dd37a622e';
log('products '+pr.length+' variants '+va.length+' | keys: active on product '+pr.filter(p=>p[A]==='1').length+', on variant '+va.filter(v=>v[VA]==='1').length+' (a hidden field may read empty in a list)');
const g={}; for(const v of va){ const k=sid(v['6aa90c7d4a22ad87b728e9f0']); (g[k]=g[k]||[]).push(v); }
const none=pr.filter(p=>!g[p.rowid]).map(p=>p['6aa8ea0c4a22ad87b728cf0c']);
const orphan=va.filter(v=>!pr.find(p=>p.rowid===sid(v['6aa90c7d4a22ad87b728e9f0']))).map(v=>v['6aa90cd04720c515252bf923']);
const one=pr.filter(p=>g[p.rowid]&&g[p.rowid].length===1); const diff=[];
for(const p of one){ const v=g[p.rowid][0]; const d=[]; if((p['6aa8ea161204328eb1af101a']||'')!==(v['6aa90c161204328eb1af1b83']||'')) d.push('reference '+p['6aa8ea161204328eb1af101a']+' / '+v['6aa90c161204328eb1af1b83']); if(Math.abs((+p['6aa8ea161204328eb1af1019']||0)-(+v['6aa90c69f363582dd37a6229']||0))>0.004) d.push('cost '+p['6aa8ea161204328eb1af1019']+' / '+v['6aa90c69f363582dd37a6229']); if(Math.abs((+p['6aa8ea161204328eb1af101f']||0)-(+v['6aa90c69f363582dd37a622c']||0))>0.004) d.push('weight '+p['6aa8ea161204328eb1af101f']+' / '+v['6aa90c69f363582dd37a622c']); if(d.length) diff.push((p[A]==='1'?'ACTIVE':'archived')+'/'+(v[VA]==='1'?'ACTIVE':'archived')+' '+p['6aa8ea0c4a22ad87b728cf0c']+' '+p.ctime.slice(0,16)+': '+d.join(', ')); }
log('no variant: '+none.length+' '+none.slice(0,20).join('; ')); log('variant without a product: '+orphan.length+' '+orphan.slice(0,10).join('; ')); log('one-variant products '+one.length+', differing '+diff.length); return {activeDiff:diff.filter(x=>x.startsWith('ACTIVE')), archived:diff.filter(x=>!x.startsWith('ACTIVE')).length};
