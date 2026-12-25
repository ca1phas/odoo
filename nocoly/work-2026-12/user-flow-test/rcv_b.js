const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e', B='15530c4c-9f5d-4357-81ea-8d50127c8d3f', V='c9950cc2-5813-4b98-b26c-d294e6bef75e';
await ems.open('Activities',V); log(JSON.stringify((await ems.buttons()).map(b=>b.name)));
log(JSON.stringify(await ems.press('Mark Done')).slice(0,400));
for (const [t,s,extra] of [['Call','TEST UAT CRM verify call B',{}],['Meeting','TEST UAT CRM verify meeting B',{'Meeting Start':'2026-12-29 10:00','Meeting End':'2026-12-29 11:00'}]]) {
 await ems.open('Leads',B,'All Opportunities'); await ems.press('Schedule Activity',{confirm:false});
 await ems.fill({'Activity Types':t},{ws:'Activities'}); await page.waitForTimeout(1200); await ems.fill({'Summary':s,...extra},{ws:'Activities'}); log(t,JSON.stringify(await ems.submit()).slice(0,300)); }
await page.waitForTimeout(3000);
log('A acts',JSON.stringify(await api.related('Leads',A,'Activities',['Summary','Status','Due Date','Activity Types','Assigned To','Notes'])).slice(0,1200));
