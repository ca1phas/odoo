await ems.list("Transfer").catch(()=>0); await slp(5000);
log('i1', await tr(IN,'alloc D',2)); await ems.press('Add to Batch',{confirm:true}); await slp(6000); log('i2', await tr(IN,'alloc D',3));
