async function mk(opts){ await ems.startNew('Orders','Quotations & Orders'); await ems.fill({'Customer':'TEST UAT SALES Buyer'});
 for(const o of opts) await ems.addRow('Order Lines',o); const r=await ems.submit(); return r.rowId||r; }
globalThis.A1=await mk([{'Product':'TEST UAT SALES Desk set','Combo Choices':['TEST UAT SALES Lamp (Brass)']}]);
globalThis.A2=await mk([{'Product':'TEST UAT SALES Desk set'}]);
log(A1,A2);
