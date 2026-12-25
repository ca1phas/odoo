const rc=(await api.find('Reconciliations','POSC/2026/00022',['Name'])).filter(x=>/PUPBK/.test(x.Name)); await ems.open('Reconciliations',rc[0]._rowid); await ems.press('Unreconcile',{confirm:true}); const t0=Date.now();
const F=['Matching #','Residual Amount','Matched Debits','Matched as Credit']; let last='';
while(Date.now()-t0<22000){ const v=J(await api.get('Journal Items','adb0721b-713b-4f15-be92-a39fb9104e90',F)); if(v!==last){ log(Date.now()-t0,v); last=v;} await sleep(400); }
