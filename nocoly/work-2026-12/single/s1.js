const P='TEST UAT WMS ';
log(JSON.stringify((await api.find('Operation Types',P,['Operation Type','Require Product Scan','Default Source Location','Default Destination Location','Create Backorder'],{pageSize:40})).map(r=>Object.values(r).slice(0,7))).slice(0,1800));
log(JSON.stringify((await api.find('Product Variants',P+'C ',['Display Name','Barcode','On Hand','Forecasted'],{pageSize:30})).map(r=>Object.values(r))).slice(0,1800));
