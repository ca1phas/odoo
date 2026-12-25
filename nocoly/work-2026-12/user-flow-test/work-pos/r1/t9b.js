const P='18800481-5984-4062-a979-40f630790f3e'; await ems.open('POS Presets',P);
const go=async v=>{ const r=await ems.fill(v).catch(e=>e.message); await sleep(500); const e=await ems.formErrors(); const s=await ems.save().catch(e=>e.message); await sleep(600); log(J(v),J(r).slice(0,200),J(e),J(s).slice(0,300)); };
await go({'Work from':'17:00','Work to':'09:00'}); await ems.shot('b9_err'); await ems.discard().catch(()=>{}); await ems.open('POS Presets',P);
await go({'Slots per Interval':0}); await ems.discard().catch(()=>{}); await ems.open('POS Presets',P);
await go({'Slots per Interval':2,'Work from':'09:00','Work to':'21:00'}); await ems.reload(); log(await ems.values(['Slots per Interval','Work from','Work to'])); log(await api.get('POS Presets',P,['Slots per Interval','Work from','Work to','Days of Week']));
await go({'Manage Orders by Time':'off'}); log('shown after off:',await ems.visible('Work from'),await ems.visible('Slots per Interval')); await go({'Manage Orders by Time':'on'}); 
