const r=await P.request('fix3',{'Vendor':P.A},[{'Product':P.CH,'Quantity':1}]); log(r);
if(r.id){for(const l of await api.related('Purchase Orders',r.id,'Order Lines',['Product'])) log(await api.get('Purchase Order Lines',l._rowid,['Description','Printed label']));}
