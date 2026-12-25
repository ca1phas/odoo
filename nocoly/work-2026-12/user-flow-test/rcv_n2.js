const J=(x,n=350)=>JSON.stringify(x).slice(0,n);
const tryNew=async(ws,vals,bad,good)=>{ await H.new(ws); await ems.fill({...vals,...bad}).catch(e=>log(ws,'fill',String(e).slice(0,250))); const r=await ems.submit(); log(ws,'neg',J([r.ok,r.rowId,r.errors,r.messages])); if(!r.ok){ await page.getByText('Edit Now').last().click({timeout:1500}).catch(()=>{}); await ems.fill(good); const q=await ems.submit(); log(ws,'good',J([q.ok,q.rowId,q.errors])); if(q.rowId) log(J(await api.get(ws,q.rowId,Object.keys(good)))); } };
await tryNew('Recurring Plans',{'Plan Name':'TEST UAT CRM verify every 0'},{'# Months':-1},{'# Months':6});
await tryNew('Activity Types',{'Name':'TEST UAT CRM verify type'},{'Default Duration':-5,'Default Reminder':-15},{'Default Duration':0,'Default Reminder':0});
log(J(await ems.edit('Stages','d64f5a3b-3695-4e17-88b3-f4148e0995eb',{'Days to rot':-1}))); log(J(await ems.formErrors())); await ems.discard();
log(J(await api.get('Stages','d64f5a3b-3695-4e17-88b3-f4148e0995eb',['Days to rot'])));
