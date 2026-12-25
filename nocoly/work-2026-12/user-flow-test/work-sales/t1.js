const tryf=async v=>{for(let k=0;k<3;k++){try{await ems.fill(v);return;}catch(e){if(k==2)throw e;await nap(1500);}}};
if(!await page.getByText('Create Record').count()){try{await ems.startNew('Orders','Quotations & Orders');}catch(e){await nap(4000);await ems.startNew('Orders','Quotations & Orders');}}
await nap(2000); log('toggle',await page.locator('.customFormItem, .customFieldsContainer > div').filter({hasText:/Create from Template/}).count(), (await ems.value('Create from Template').catch(e=>e.message)));
await tryf({'Customer':'TEST UAT SALES Buyer'}); await tryf({'Create from Template':'on'}); await nap(1500);
globalThis.TN='TEST UAT SALES Recheck template';
await tryf({'Quotation Template':TN}); await nap(6000);
for(const r of await ems.rows('Order Lines'))log([r.Sequence,r['Display Type'],r.Product,r.Description,r.Quantity,r["Customer's Copy"]].join(' | '));
await ems.shot('tpl');
const r=await ems.submit(); log(r.ok,r.errors,r.rowId); globalThis.NQ=r.rowId;
