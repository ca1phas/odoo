const J=(x,n=900)=>JSON.stringify(x).slice(0,n);
log(J((await H.cal('rcv-cal1')).filter(t=>/verify/.test(t))));
const w=await H.resch('9f6e2324-06b1-4676-80f7-538d0893653e',{'Meeting Start':'2026-12-31 14:00','Meeting End':'2026-12-31 15:30'}); log(J(w));
await page.waitForTimeout(6000); log(J(await api.get('Activities','9f6e2324-06b1-4676-80f7-538d0893653e',['Meeting Start','Meeting End','Due Date','Status'])));
