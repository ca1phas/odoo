const id='818d6c98-fb55-4a76-9b8c-d5781bcb7f3a';
ems.discard&&await ems.discard().catch(()=>{});
await ems.open('Orders',id,'Quotations & Orders'); await ems.tab('Order Lines'); await new Promise(r=>setTimeout(r,2500));
log(await ems.editRow('Order Lines',1,{'Quantity':3}).catch(e=>String(e).slice(0,160)));
log(await ems.save().catch(e=>String(e).slice(0,160)));
log(await api.related('Orders',id,'Order Lines',['Product','Quantity']), await api.get('Orders',id,['Locked']).catch(e=>String(e).slice(0,200)));
