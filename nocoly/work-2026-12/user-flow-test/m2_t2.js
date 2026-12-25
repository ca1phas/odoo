const m=(await api.find('Manufacturing Orders','MRP2 FIX byproduct three',['Reference','State']))[0], id=m._rowid;
await ems.open('Manufacturing Orders', id); await sl(2500);
const a=await ems.addRow('By-Products',{'By-product':'TEST UAT MRP R2 Shard'}).catch(e=>({err:String(e).slice(0,300)})); log('without quantity', short(a)); await ems.shot('b7-add1');
