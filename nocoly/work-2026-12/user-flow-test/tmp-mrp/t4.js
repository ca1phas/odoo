const w=(await api.find('Bills of Materials','TUM-BOM-WALNUT',['Reference']))[0]._rowid;
log('seq', JSON.stringify(await ems.edit('Bills of Materials',w,{Sequence:5})).slice(0,150));
let r=await order('Shelf (Walnut)',1,'FIX B17'); log('walnut at seq 5',r.ref,JSON.stringify(await api.wait('Manufacturing Orders',r.id,'Bill of Material',x=>!!x,25)));
log('back', JSON.stringify(await ems.edit('Bills of Materials',w,{Sequence:0})).slice(0,150), JSON.stringify(await api.get('Bills of Materials',w,['Sequence'])));
r=await order('Table',1,'FIX B17').catch(e=>({ref:String(e).slice(0,200)})); if(r.id) log('table',r.ref,JSON.stringify(await api.wait('Manufacturing Orders',r.id,'Bill of Material',x=>!!x,25)));else log(JSON.stringify(r));
