const id=await moId('WH/MO/00255'); await ems.open('Manufacturing Orders',id); log(JSON.stringify(await ems.press('Produce All',{confirm:true})).slice(0,250));
log(await settle(id,/Done/,60)); log(await stock('Folding Table','Folding Stool','Crate','Camping Crate'));
