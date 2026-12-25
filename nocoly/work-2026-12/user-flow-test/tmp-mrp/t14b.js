const id=await moId('WH/MO/00255'); const F=['Product','To Consume','Unit','Line of the bill'];
const cp=async()=>(await api.related('Manufacturing Orders',id,'Components',F));
const a=await cp(); await ems.open('Manufacturing Orders',id); await ems.fill({'Quantity To Produce':1}); log(JSON.stringify(await ems.save()).slice(0,100));
await until(cp,v=>v.some(x=>+x['To Consume']===4),40); await sl(3000); const b=await cp();
log(b.map(x=>sh(x.Product)+' '+n0(x['To Consume'])+(a.some(y=>y._rowid===x._rowid)?' same line':' NEW line')).join('; '));
log(JSON.stringify(await api.get('Manufacturing Components',b[1]._rowid,['Line of the bill','Filled By'])));
log(await stock('Folding Table','Folding Stool','Crate','Camping Crate'));
await ems.open('Manufacturing Orders',id); log(JSON.stringify(await ems.press('Confirm',{confirm:true})).slice(0,200)); log(await ready(id,60)); log(await mo(id));
