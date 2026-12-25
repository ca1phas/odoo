const F=['Number','Customer / Vendor','Journal','Invoice Date','Due Date','Type','Status','Total','Amount Due','Payment Status','Payment Terms'];
log(await api.get('Invoices','1eb2885d-99c8-418c-8306-e17a7534dc5b',F));
await ems.startNew('Invoices','Invoices').catch(e=>log('new',e.message));
await ems.fill({'Customer / Vendor':'TEST UAT SALES Buyer','Journal':'TEST UAT SALES Invoices','Invoice Date':'2026-11-20'});
log(await ems.values(['Type','Journal','Invoice Date','Due Date','Payment Terms']));
await ems.addRow('Invoice Lines',{'Product':'TEST UAT SALES B Desk','Quantity':1});
const r=await ems.submit(); log(r); globalThis.INV=r;
