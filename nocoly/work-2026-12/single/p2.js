await st('PRJ-12',4,'Typed Quantity Delivered 0.5 on the order line, created and confirmed the invoice','2,500.00 + 200.00 = 2,700.00; Revenue 2,500.00, Still to Invoice 2,700.00','INV/2026/00048 Posted 2500.00 + 200.00 = 2700.00; Revenue 2500.00 at once, Still to Invoice empty at first and 2700.00 about 1 to 2 minutes later','pass','invoice '+S.i11);
await st('PRJ-12',5,'Logged 2026-12-24 Engineer 2 h on the task Survey of the package project','Timesheets (Manual), cost 80.00, not billed; delivered stays 0.50','Timesheets (Manual), -80.00, Billed On empty; Quantity Delivered 0.50; Costs 80.00, Margin 2420.00','pass','entry '+S.h22);
log(js(await change('Milestones',S.gm2,{'Reached':'on'})).slice(0,120)); await sleep(20000);
const q0=await api.get('Order Lines',S.sol9,['Quantity Delivered']); log('after milestone',js(q0));
await ems.open('Orders',S.so9); await sleep(800); log(js(await ems.editRow('Order Lines',1,{'Quantity Delivered':1}).catch(e=>String(e).slice(0,200))).slice(0,200)); log(js(await ems.save()));
const w=await until(()=>api.get('Orders',S.so9,['Invoice Status']),v=>v['Invoice Status']==='To Invoice',30); log(w.s,js(w.v));
