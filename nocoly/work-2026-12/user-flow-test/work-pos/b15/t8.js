const S22='4044334a-5851-4fcc-ad4b-f182c59357bc',S28='734184b4-bfb9-4c2f-a09c-d6b29577143b',P4='adb0721b-713b-4f15-be92-a39fb9104e90',P9='bd0b617c-d2fc-4027-9776-aa68240bf419',A=['Number','Matching #','Residual Amount','Reconcile With'];
const show=async t=>{log(t);for(const i of [S22,S28,P4,P9]) log(J(await api.get('Journal Items',i,A)).slice(0,130));}; const idle=async(i)=>{for(let k=0;k<25;k++){await sleep(1500); const x=await api.get('Journal Items',i,A); if(x['Matching #']&&!x['Reconcile With']) return;}};
log(J(await pickRec(S22,['PUPBK/2026/00009','PUPBK/2026/00004']))); await idle(S22); await show('both payments on 22');
log(J(await pickRec(S28,['PUPBK/2026/00004']))); await idle(S28); await show('28 with the rest of 4');
log(J((await api.find('Reconciliations','PUPBK/2026/0000',['Name','Number','Amount','Matching #'])).filter(x=>/POSC/.test(x.Name))));
