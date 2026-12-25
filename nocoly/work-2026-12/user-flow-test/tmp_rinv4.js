const id='a48ba35a-8862-4753-bb82-98c156b293e4'; log(JSON.stringify(await api.get('Invoices',id,['Number','Status','Total','Amount Due','Amount Paid','Payment Status'])));
log('match left:',JSON.stringify(await api.related('Invoices',id,'Reconciliations'))); const it=await api.related('Invoices',id,'Items'); log('items',it.length);
for(const x of it.slice(0,3)) log(JSON.stringify(await api.get('Journal Items',x._rowid,['Label','Debit','Credit','Status','Residual','Reconciled'].filter(n=>true)).catch(e=>e.message.slice(0,160))));
const t=(await api.find('Invoices','TFS/2026/00046',['Number','Status','Total','Amount Due','Payment Status']))[0]; log(JSON.stringify(t));
