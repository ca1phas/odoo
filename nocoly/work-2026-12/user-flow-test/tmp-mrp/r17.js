await ems.list("Products").catch(()=>0); await slp(6000);
log(await prod('alloc D')); log('dn', await tr(OUT,'alloc D',3)); log('du', await tr(OUT,'alloc D',3,{Priority:'Urgent'}));
