const mk=async(mo,q,lot)=>{ await ems.startNew('Unbuild Orders'); await ems.fill({'Manufacturing Order':mo}); await sl(2500); await ems.fill({Quantity:q,'Lot/Serial Number':lot}); const r=await ems.submit(); return r.rowId; };
const id=await mk('WH/MO/00189',3,'TUM-PAINT-03'); await ems.open('Unbuild Orders',id); await ems.press('Unbuild',{confirm:true});
let v; for(let i=0;i<22;i++){ await sl(2500); v=(await api.get('Unbuild Orders',id,['Product Transfer','Status','Reference'])); const t=(await api.find('Transfer',v.Reference,['Reference','Status','Source Document'],{pageSize:4})); if(t.length&&/Cancel|Done/.test(t[0].Status)){ log('transfer',JSON.stringify(t[0])); break; } }
log(JSON.stringify(v)); log(id);
log(JSON.stringify((await api.find('Stock','TUM-PAINT',STK,{pageSize:40})).filter(x=>/WH\/Stock/.test(x.Location)).map(x=>[+x['On Hand'],'res',+x.Reserved,x['Lot/Serial Number']].join('|'))));
