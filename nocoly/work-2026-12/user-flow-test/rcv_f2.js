const tot=async()=>{ await page.waitForTimeout(2500); return (await page.getByText(/^Total \d+/).first().innerText().catch(()=>'?')); };
await page.mouse.click(1060,105); await page.keyboard.type('1000'); await page.keyboard.press('Enter'); await page.mouse.click(1300,62); log('team and min 1000',await tot());
await page.mouse.click(832,105); await page.waitForTimeout(500); await page.mouse.click(1300,62); log('team off',await tot());
await page.mouse.click(1060,105); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); await page.keyboard.press('Enter'); await page.mouse.click(1300,62); log('all off',await tot());
const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e';
for(const n of [1,2]) { const r=await H.act(A,{'Activity Types':'TEST UAT CRM Site visit','Summary':'TEST UAT CRM verify batch '+n,'Due Date':`2027-01-0${3+n} 10:00`}); log(r.ok,r.rowId); }
await ems.list('Activities','My Activities'); log(JSON.stringify(await ems.listRows('TEST UAT CRM verify batch')).slice(0,500)); await ems.shot('rcv-bl');
