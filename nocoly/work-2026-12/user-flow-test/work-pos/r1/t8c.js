log(await api.get('POS Orders','23625994-ec1e-49ef-96b8-dbc6f9c961eb',['Inventory Status','Delivery Transfer'])); log((await onHand('Mug')).pop());
const hv=(await exact('Product Variants','Product','TEST UAT POS Honey',[]))._rowid; log(await ems.edit('Product Variants',hv,{'Extra Packagings':'Pack of 6'}).then(r=>J([r.ok,r.errors,r.messages]),e=>e.message.slice(0,300)));
const r=await mk('Packaging Barcodes',{'Barcode':'9551234560079','Product':'TEST UAT POS Honey','Unit':'Pack of 6'}).catch(e=>({err:e.message.slice(0,300)})); log(J([r.ok,r.errors,r.err]));
await T.open(TILL); log(await scan('9551234560079')); await sleep(3000); log((await T.win()).slice(0,300));
