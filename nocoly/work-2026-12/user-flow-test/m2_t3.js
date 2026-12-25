const m=(await api.find('Manufacturing Orders','MRP2 FIX byproduct three',['Reference','State']))[0], id=m._rowid;
await ems.open('Manufacturing Orders', id); await sl(2500);
const a=await ems.addRow('By-Products',{'By-product':'TEST UAT MRP R2 Shard','Quantity Produced':2}).catch(e=>({err:String(e).slice(0,300)})); log(short(a));
log(JSON.stringify(await api.related('Manufacturing Orders', id, 'By-Products', ['By-product','To Produce','Quantity Produced','Unit','Cost Share (%)'])));
await ems.reload(); await sl(1500); log(short(await ems.press('Produce All',{confirm:true})));
