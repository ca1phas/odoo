const f=['Name','Company','Street','City','Active'];
const l=await api.find('Contacts','TEST UAT MASTER',f,{pageSize:60}).catch(e=>String(e).slice(0,300));
if(!Array.isArray(l)){log(l);return;}
const p=l.filter(x=>x.Company&&String(x.Company).includes('TEST UAT MASTER'));
log(p.slice(0,6));
const a=p.find(x=>String(x.Street||'').length)||p[0]; if(!a){log('none');return;}
const co=l.find(x=>x.Name===a.Company)||(await api.find('Contacts',a.Company,f))[0];
log('before',a,co);
const r=await ems.edit('Contacts',a._rowid,{'Street':'99 Jalan Sendiri'}).catch(e=>({err:e.message.slice(0,300)}));
await ems.page?.waitForTimeout?.(8000);
log('save',JSON.stringify({ok:r.ok,err:r.err,errors:r.errors,m:r.messages}).slice(0,300));
await new Promise(z=>setTimeout(z,8000));
log('after',await api.get('Contacts',a._rowid,f),await api.get('Contacts',co._rowid,f));
