const T0='RC Toaster'; const out={};
await ems.cancelNew().catch(()=>{});
out.A=await NEWR('fx until 9',T0,'2026-12-30 09:00','2026-12-30 10:00',{'Repeat Every':1,'Repeat Unit':'Days','Until':'Until','End Date':'2026-12-31'}).catch(e=>String(e).slice(0,300));
out.B=await NEWR('fx nodate',T0,'','',{'Repeat Every':1,'Repeat Unit':'Weeks','Until':'Forever'}).catch(e=>String(e).slice(0,300));
log(JSON.stringify(out));
