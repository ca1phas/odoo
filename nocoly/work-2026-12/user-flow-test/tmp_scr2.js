const f=['Reference','Status','Product','Scrap Location','Source Location','Quantity'];
const r=await ems.create('Scrap',{'Product':'TEST UAT WMS R Clip','Quantity':1,'Source Location':'UWA/Stock'}).catch(e=>({err:e.message.slice(0,260)})); log('create',JSON.stringify(r).slice(0,300));
if(r.rowId){ await new Promise(z=>setTimeout(z,4000)); log('saved',JSON.stringify(await api.get('Scrap',r.rowId,f))); await ems.open('Scrap',r.rowId); log('buttons',await ems.buttons());
 const b=(await ems.buttons()).find(x=>/^Validate/.test(typeof x==='string'?x:x.name))||'Validate'; const p=await ems.press(typeof b==='string'?b:b.name,{confirm:true}).catch(e=>({err:e.message.slice(0,260)})); log('press',JSON.stringify(p).slice(0,300));
 const w=await api.wait('Scrap',r.rowId,'Status','Done',45).catch(e=>e.message); log('after',JSON.stringify(await api.get('Scrap',r.rowId,f))); }
