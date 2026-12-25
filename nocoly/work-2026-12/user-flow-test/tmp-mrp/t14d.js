await ems.list("Unbuild Orders"); await sl(6000); await ems.startNew('Unbuild Orders'); await ems.fill({Product:P+'Camping Crate'}); await sl(1500); await ems.fill({'Bill of Material':'TUM-BOM-CRATE',Quantity:1,Unit:'Units','Source Location':'WH/Stock','Destination Location':'WH/Stock'}); const r=await ems.submit(); log(JSON.stringify(r).slice(0,160));
await ems.open('Unbuild Orders',r.rowId); log(JSON.stringify(await ems.press('Unbuild',{confirm:true})).slice(0,120)); await api.wait('Unbuild Orders',r.rowId,'Status','Done',45); await sl(3000);
log(JSON.stringify(await api.get('Unbuild Orders',r.rowId,['Reference','Status','Product Transfer','Components Transfer'])));
log(await whs('Folding Table','Folding Stool','Crate','Camping Crate','Camping Set'));
