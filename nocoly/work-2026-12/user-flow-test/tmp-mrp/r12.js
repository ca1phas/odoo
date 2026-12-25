await ems.cancelNew().catch(()=>0); const l=await api.find('Transfer','UWA/IN',['Reference','Status','Batch Transfer'],{pageSize:4}); log(JSON.stringify(l));
const i2='0248efda-bcdf-4272-a87c-fef930be444f'; await ems.open('Transfer',i2,'All Transfers'); log(JSON.stringify(await ems.press('Add to Batch',{confirm:true})).slice(0,300)); await slp(9000);
const t=await api.get('Transfer',i2,['Reference','Batch Transfer','Status']); log(JSON.stringify(t));
log(JSON.stringify(await api.find('Batch Transfers','',['Reference','Status'],{pageSize:2})));
