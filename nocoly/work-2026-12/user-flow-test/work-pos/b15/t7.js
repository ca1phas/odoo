const P='adb0721b-713b-4f15-be92-a39fb9104e90',S='4044334a-5851-4fcc-ad4b-f182c59357bc',A=['Matching #','Residual Amount'];
log(J(await pickRec(P,['POSC/2026/00022']))); for(let i=0;i<20;i++){ if((await api.get('Journal Items',S,A))['Residual Amount']==='0.00') break; await sleep(1500);} await sleep(7000);
const rc=(await api.find('Reconciliations','POSC/2026/00022',['Name'])).filter(x=>/PUPBK/.test(x.Name)); await ems.open('Reconciliations',rc[0]._rowid); await ems.press('Unreconcile',{confirm:true}); await sleep(9000);
for(const i of [P,S]) log(J(await api.get('Journal Items',i,A)));
