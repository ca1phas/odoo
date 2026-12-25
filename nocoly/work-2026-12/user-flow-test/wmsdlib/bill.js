const K=W.keep; await ems.open('Invoices',K.bill); await L.sleep(4000); const st=ems.state?JSON.stringify(await ems.state('Invoice Date')):''; log(st);
for(let k=0;;k++){ try{ await ems.fill({'Invoice Date':'2026-12-25'}); break;}catch(e){ if(k>2) throw e; log('again'); await ems.reload(); await L.sleep(4000);} }
await ems.fill({"Vendor's Document":W.D+'bill avg 2'}); await ems.editRow('Lines',1,{'Unit Price':16}); const s=await ems.save(); log(JSON.stringify(s).slice(0,300)); await L.sleep(6000); await ems.reload();
log(JSON.stringify(await ems.rows('Lines')).slice(0,400), JSON.stringify(await ems.values(['Untaxed Amount','Total'])));
