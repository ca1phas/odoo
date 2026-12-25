await T.f().getByText("UPOS-LOT-A").last().click(); await sleep(500); log(await order());
log((await pay([['Card']])).slice(0,200)); const v=await validate(); log(v.toast,v.end.slice(-80)); await sleep(10000);
globalThis.SES='d4bb9eec-9cb0-46f7-a89d-08cc84c6a1fc'; const o=await lastOrder(['Delivery Transfer']); log(J(o)); log(await api.related('POS Orders',o.id,'POS Order Lines',['Product','Quantity','Total (Tax Incl.)','Pack Operation Lots']));
for(const n of ['POS/2026/12/00455','POS/2026/12/00442','POS/2026/12/00457']) log(n,(await sale(n,['Delivery Transfer'])).o);
log(await api.find('Transfers','WH/OUT/03767',['Status','Reference']));
