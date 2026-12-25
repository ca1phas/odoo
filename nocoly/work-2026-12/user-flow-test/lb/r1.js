const t0=Date.now();
const r = await ems.create('Transfer', {'Operation Type':'TEST UAT WMS Recheck B: Receipts','Contact':'TEST UAT WMS Supplier','Source Document':'TEST UAT WMSL q01'}, 'Receipts');
log(JSON.stringify(r), (Date.now()-t0)/1000);
