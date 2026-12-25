const P='adb0721b-713b-4f15-be92-a39fb9104e90',S='4044334a-5851-4fcc-ad4b-f182c59357bc',A=['Number','Matching #','Residual Amount'];
const show=async l=>{for(const i of l) log(J(await api.get('Journal Items',i,A)));};
const rc=(await api.find('Reconciliations','POSC/2026/00022',['Name','Number','Amount','Matching #','Partner','Account','Debit origin','Credit origin'])).filter(x=>/PUPBK/.test(x.Name)); log(J(rc));
await ems.open('Reconciliations',rc[0]._rowid); log((await ems.buttons()).map(b=>b.name)); log(J(await ems.press('Unreconcile',{confirm:true})).slice(0,300));
await api.wait('Journal Items',P,'Matching #','',50).catch(e=>log(e.message)); await sleep(9000); await show([P,S]);
log(J(await pickRec(P,['POSC/2026/00022']))); for(let i=0;i<20;i++){ if((await api.get('Journal Items',S,A))['Matching #']) break; await sleep(1500);} await sleep(4000); await show([P,S]);
