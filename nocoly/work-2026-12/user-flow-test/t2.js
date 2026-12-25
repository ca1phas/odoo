const id='ce2c459c-c169-4647-8dd2-d1c74ed396bd';
const g=async id=>{const o=await api.get('Manufacturing Orders',id,['Reference','State','Product','Bill of Material']);const c=await api.related('Manufacturing Orders',id,'Components',['Product']).catch(e=>String(e));return JSON.stringify(o)+' C:'+JSON.stringify(c).slice(0,260)};
await sl(8000); log('start',await g(id));
for (const p of ['Shelf (Oak)','Shelf Board','Oak Board']) { log(p,JSON.stringify(await ems.edit('Manufacturing Orders',id,{Product:P+p})).slice(0,200)); await sl(17000); log(await g(id)); }
