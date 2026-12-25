for (const [T,want] of [['30 Days','160.00'],['TEST UAT FINANCE 3/10 always','155.20']]) { let t0=Date.now(); await ems.edit('Invoices',F.S.b6a,{'Payment Terms':T}); 
for(let k=0;k<9;k++){ await sleep(2500); const d=await F.doc(F.S.b6a); if(k==8||d.Tax===want) { log(T,((Date.now()-t0)/1000).toFixed(0),d.Tax,d.Total); break; } } }
