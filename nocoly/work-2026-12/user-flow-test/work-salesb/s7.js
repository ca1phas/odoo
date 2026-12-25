const S='22c4e7d5-03c1-4bb6-834d-a61d0c3924f8';
const grid=async()=>(await page.locator('body').innerText()).replace(/\s+/g,' ');
if(!await page.locator('.workSheetNewRecord:visible').count()){await ems.open('Orders',S);await ems.press('Schedule Activity',{confirm:false});await nap(4000);}
ems.cur=L.wsMeta('Activities');
await ems.fill({'Summary':'TEST UAT SALES ask for an answer','Activity Types':'Call','Due Date':'2026-12-26 10:00'});log(JSON.stringify(await ems.submit()).slice(0,300));
await nap(12000);
const A=(await api.find('Activities','TEST UAT SALES ask for an answer',['Summary','Due Date','Status','Order']))[0]||{};log(JSON.stringify(A));globalThis.AC=A._rowid;
await ems.open('Orders',S);await nap(2000);let t=await grid();let k=t.indexOf('ask for an answer');log('on quotation',k<0?'NO':t.slice(k-120,k+120));await ems.shot('s14-7b');
await page.goto('about:blank');await ems.list('Activities','My Activities');await nap(6000);t=await grid();log('My Activities',t.includes('TEST UAT SALES ask'),t.match(/Total \d+ row[^ ]*/)?.[0]);
if(AC){await ems.open('Activities',AC);log(await btns());log(JSON.stringify(await ems.press('Mark Done',{confirm:true})).slice(0,250));await api.wait('Activities',AC,'Status','Done',60).catch(()=>log('not done'));}
await nap(4000);
await page.goto('about:blank');await ems.list('Activities','My Activities');await nap(6000);t=await grid();log('My Activities after',t.includes('TEST UAT SALES ask'),t.match(/Total \d+ row[^ ]*/)?.[0]);
await ems.open('Orders',S);await nap(2000);t=await grid();k=t.indexOf('ask for an answer');log('on quotation',k<0?'NO':t.slice(k-120,k+120));
