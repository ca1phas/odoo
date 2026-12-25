const i2=await tr(IN,'alloc C',3); log('i2', i2); const r=await ems.press('Add to Batch',{confirm:false}); log(JSON.stringify(r).slice(0,900));
