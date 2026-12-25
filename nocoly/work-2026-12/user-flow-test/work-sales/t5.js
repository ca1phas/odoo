const tryf=async v=>{for(let k=0;k<3;k++){try{await ems.fill(v);return;}catch(e){if(k==2)throw e;await nap(1500);}}};
const rw=async t=>{log(t);for(const r of await ems.rows('Order Lines'))log('   '+[r['Display Type'],r.Product,r.Description,r.Quantity].join(' | '));};
const T=await api.find('Orders','',['Number','Template Name'],{where:{'Is Template':1}}); log(T.map(x=>x.Number+' '+x['Template Name']).join('; '));
const B=T.find(x=>/TEST/.test(x['Template Name'])&&x['Template Name']!='TEST UAT SALES Recheck template')||T[0];
try{await ems.startNew('Orders','Quotations & Orders');}catch(e){await nap(4000);await ems.startNew('Orders','Quotations & Orders');} await nap(2000);
await tryf({'Customer':'TEST UAT SALES Buyer'}); await tryf({'Customer Reference':'TEST UAT SALES switch','Quotation/Order Date':'2026-12-20 09:00'});
await tryf({'Create from Template':'on'}); await nap(1000); await tryf({'Quotation Template':B['Template Name']}); await nap(6000); await rw(B['Template Name']);
await tryf({'Quotation Template':'TEST UAT SALES Recheck template'}); await nap(6000); await rw('Recheck template');
const r=await ems.submit(); log(r.ok,r.errors); await nap(6000); log(await api.get('Orders',r.rowId,['Number','Customer Reference','Quotation/Order Date','Total','Quotation Template']));
