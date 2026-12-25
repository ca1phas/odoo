const R=ARG;
for(let i=0;i<20;i++){ const a=await api.related('Activity Plan Launches',R,'Created Activities',['Summary']); if(a.length>=N) break; await page.waitForTimeout(2000);} 
for (const x of await api.related('Activity Plan Launches',R,'Created Activities',['Summary'])) { const g=await api.get('Activities',x._rowid,['Summary','Due Date','Status','Activity Types','Notes','Lead']); log(JSON.stringify(g).slice(0,330)); }
