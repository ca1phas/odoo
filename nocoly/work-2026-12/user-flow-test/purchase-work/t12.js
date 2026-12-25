const id='818d6c98-fb55-4a76-9b8c-d5781bcb7f3a'; await ems.list('Orders','Quotations & Orders');
const o=(await api.find('Purchase Orders','P00367',['Order Reference','Source','Vendor']))[0]; log(o, (await api.related('Purchase Orders',o._rowid,'Order Lines',['Product','Quantity'])));
await ems.open('Orders',id,'Quotations & Orders'); log(await ems.press('Cancel',{confirm:true})); log(await api.wait('Orders',id,'Status','Cancelled',40));
