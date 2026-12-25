const m=(await api.find('Manufacturing Orders','MRP2 FIX byproduct five',['Reference','State']))[0], id=m._rowid;
const b=(await api.related('Manufacturing Orders', id, 'By-Products', ['By-product']))[0];
await ems.open('By-products', b._rowid); await sl(1200); await ems.fill({'Quantity Produced':0}); log('zero',short(await ems.save()));
await ems.open('Manufacturing Orders', id); await sl(2500);
log(short(await ems.addRow('By-Products',{'By-product':'TEST UAT MRP R2 Shard','Quantity Produced':2}).catch(e=>({err:String(e).slice(0,300)}))));
await ems.reload(); await sl(1500); log(short(await ems.press('Produce All',{confirm:true})));
