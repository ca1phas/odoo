const i1='ce089433-dfb1-4217-bb97-c072afb2b069'; await ems.open('Transfer',i1,'All Transfers'); log(JSON.stringify(await ems.press('Add to Batch',{fill:{'Add to This Batch':'BATCH/00145'},confirm:true})).slice(0,300)); await slp(8000);
log(JSON.stringify(await api.get('Transfer',i1,['Reference','Batch Transfer'])));
const b=(await api.find('Batch Transfers','BATCH/00145',['Batch Reference']))[0]; log(JSON.stringify(b));
await ems.open('Batch Transfers',b._rowid); log((await ems.buttons()).map(x=>x.name).join(',')); log(JSON.stringify(await ems.press('Allocation',{confirm:true})).slice(0,200)); await slp(22000); await ems.reload(); log(JSON.stringify(await ems.rows('Allocation').catch(e=>String(e).slice(0,150)))); 
