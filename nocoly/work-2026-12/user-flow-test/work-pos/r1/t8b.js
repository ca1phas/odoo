globalThis.SES='d4bb9eec-9cb0-46f7-a89d-08cc84c6a1fc';
log(await onHand('Mug')); await T.click('Clear').catch(()=>{}); await sleep(300); if(/Clear|Empty/.test(await T.win())) { log(await T.win()); }
log(await scan('9551234560062')); await tap('Tea',1); log(await order());
log(await pay([['Cash']])); const v=await validate(); log(v.win.slice(0,300), v.end.slice(0,250)); await sleep(9000);
const o=await lastOrder(); log(J(o)); log(await api.related('POS Orders',o.id,'POS Order Lines',['Product','Quantity','Unit Price','Total (Tax Incl.)'])); log(await onHand('Mug'));
