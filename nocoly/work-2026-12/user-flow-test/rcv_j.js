const J=(x,n=500)=>JSON.stringify(x).slice(0,n);
await page.setViewportSize({width:3600,height:1500}); await ems.list('Leads','Forecast'); await page.waitForTimeout(5000);
const b=await page.getByText('TEST UAT CRM verify Feb',{exact:true}).first().boundingBox(); await page.mouse.click(b.x+100,b.y+126); await page.waitForTimeout(2500); await ems.shot('rcv-nq');
const d=page.locator('.ant-modal:visible, .hap-modal:visible, [role=dialog]:visible').last(); log((await d.innerText().catch(()=>'no window')).slice(0,400).replace(/\n/g,' | '));
