const names=async()=>(await ems.buttons()).map(b=>typeof b==='string'?b:JSON.stringify(b).slice(0,80)).join(' ; ');
for(const [mo,lot] of [['WH/MO/00183',''],['WH/MO/00189','TUM-PAINT-03']]){ await ems.startNew('Unbuild Orders'); await ems.fill({'Manufacturing Order':mo}); await sl(2500); const v={Quantity:1}; if(lot) v['Lot/Serial Number']=lot; await ems.fill(v); const r=await ems.submit(); await ems.open('Unbuild Orders',r.rowId); log(mo,lot,r.rowId,await names());
 if(lot){ await ems.shot('b21-btn'); } }
