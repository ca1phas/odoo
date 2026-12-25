const id=await moId('WH/MO/00256'); const pl=async()=>(await api.related('Manufacturing Orders',id,'Work Orders',['Work Order','Status','Planned Start','Planned End'])).map(w=>`${sh(w['Work Order'])} ${w.Status} ${w['Planned Start']}→${w['Planned End']}`).join('; ');
log(await pl()); const cm=(await api.related('Manufacturing Orders',id,'Component Moves',['Product','Status']))[0]; log(JSON.stringify(await api.get('Stock Moves',cm._rowid,['Scheduled Date'])));
await ems.open('Manufacturing Orders',id); log(JSON.stringify((await ems.buttons()).map(b=>b.name))); await ems.shot('g1-planned');
await ems.fill({Start:'2026-12-30 09:00'}); await ems.save(); log(await until(pl,v=>!/→2026/.test(v),45)); await ems.reload(); log(JSON.stringify((await ems.buttons()).map(b=>b.name)));
