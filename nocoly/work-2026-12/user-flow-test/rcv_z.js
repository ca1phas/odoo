const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e';
log(J(await api.get('Activities','e78a156b-1a81-41d8-9ecb-0152c9a77ef7',['Due Date','Contact'])));
const m=await H.act(A,{'Activity Types':'Meeting','Summary':'TEST UAT CRM verify meet','Meeting Start':'2026-12-30 10:00','Meeting End':'2026-12-30 11:00'}); log('meet',J(m));
const d=await H.act(A,{'Activity Types':'Meeting','Summary':'TEST UAT CRM verify allday','All Day':'on','Meeting Start':'2026-12-31 09:00','Meeting End':'2026-12-31 10:00'}); log('allday',J(d));
