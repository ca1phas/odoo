for(let k=0;k<2;k++){ const r=await F.pay(F.S.b4a,{'Payment Amount':10+k,'Payment Memo':'TEST UAT FINANCE B9'}).catch(e=>({err:e.message.slice(0,150)})); if(r.err) log(r.err); await sleep(9000); }
log((await F.pays(F.S.b4a)).map(x=>x.Number+' '+x.Amount+' '+x.Status).join('; '));
