const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e';
await ems.open('Leads',A,'All Opportunities');
await ems.press('Schedule Activity',{confirm:false});
const show=async l=>log(l,JSON.stringify(await ems.values(['Activity Types','Summary','Due Date','Notes','Assigned To','Status'],{ws:'Activities'}).catch(e=>e.message)).slice(0,500));
await ems.fill({'Activity Types':'TEST UAT CRM Site visit'},{ws:'Activities'}); await page.waitForTimeout(1500); await show('visit',{ws:'Activities'});
await ems.fill({'Activity Types':'Call'},{ws:'Activities'}); await page.waitForTimeout(1500); await show('to call',{ws:'Activities'});
await ems.fill({'Activity Types':'TEST UAT CRM Site visit'},{ws:'Activities'}); await page.waitForTimeout(1500); await show('back visit',{ws:'Activities'});
await ems.shot('rcv-b6');
log(JSON.stringify(await ems.submit()).slice(0,400));
