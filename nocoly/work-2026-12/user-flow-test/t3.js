const id='ce2c459c-c169-4647-8dd2-d1c74ed396bd';
const g=async id=>{const o=await api.get('Manufacturing Orders',id,['Reference','State','Product','Bill of Material']);const c=await api.related('Manufacturing Orders',id,'Components',['Product']).catch(e=>String(e));return JSON.stringify(o)+' C:'+JSON.stringify(c).slice(0,260)};
const r=await order('Shelf (Walnut)',1,'keep',{'Bill of Material':'TUM-BOM-SHELFGEN'}); log(r.id,r.ref,r.bom); 
log(JSON.stringify(await ems.edit('Manufacturing Orders',id,{Product:P+'Shelf (Walnut)'})).slice(0,120)); await sl(15000); log(await g(id)); log(await g(r.id));
await ems.open('Manufacturing Orders',id); log(JSON.stringify(await ems.press('Confirm',{confirm:true})).slice(0,300)); await settle(id,/Confirmed|Progress/,45).then(log);
