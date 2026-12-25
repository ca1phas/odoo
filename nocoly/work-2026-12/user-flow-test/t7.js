await ems.list("Unbuild Orders"); await sl(6000);
const mk=async(p,bom,lot)=>{ await ems.startNew('Unbuild Orders'); await ems.fill({Product:P+p}); await sl(1500); await ems.fill({'Bill of Material':bom,Quantity:1,Unit:'Units','Source Location':'WH/Stock','Destination Location':'WH/Stock'}); if(lot) await ems.fill({'Lot/Serial Number':lot}); const r=await ems.submit(); if(!r.ok) { log(JSON.stringify(r).slice(0,400)); await ems.cancelNew(); } return r.rowId; };
const show=async id=>JSON.stringify(await api.get('Unbuild Orders',id,['Reference','Status','Product','Bill of Material','Manufacturing Order','Product Transfer','Components Transfer','Lot/Serial Number']));
const a=await mk('Wall Paint','TUM-BOM-PAINT','TUM-PAINT-01'); await ems.open('Unbuild Orders',a); log(JSON.stringify(await ems.press('Unbuild',{confirm:true})).slice(0,300)); await sl(20000); log(a,await show(a));
log(await stock('Wall Paint','Paint Base'));
log((await notices(2,'')||''));
const q=(await api.find('Transfer','WH/MFG/03890',['Reference','Status']))[0]; await ems.open('Transfer',q._rowid,'All Transfers'); log(JSON.stringify(await ems.buttons())); 
