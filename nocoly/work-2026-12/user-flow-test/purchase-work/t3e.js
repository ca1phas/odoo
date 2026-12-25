const id='6ac2f5ca-7ebd-40b3-ad0b-cb0659144e03'; const sl=n=>new Promise(r=>setTimeout(r,n));
await ems.open('Purchase Orders',id,'Requests for Quotation'); await sl(1500);
log(await ems.editRow('Order Lines',1,{'Description':'TEST blue, please'})); log((await ems.save()).ok); await sl(4000);
for(const l of await api.related('Purchase Orders',id,'Order Lines',['Product'])) log(await api.get('Purchase Order Lines',l._rowid,['Description','Printed label']));
await ems.open('Purchase Orders',id,'Requests for Quotation'); log(await ems.press('Cancel',{confirm:true})); log(await api.wait('Purchase Orders',id,'Status','Cancelled',30));
