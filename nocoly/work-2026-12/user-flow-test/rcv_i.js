const J=(x,n=500)=>JSON.stringify(x).slice(0,n);
await page.setViewportSize({width:3600,height:1500}); await ems.list('Leads','Forecast'); await page.waitForTimeout(5000);
log(J(await page.locator('.boardTitle').allInnerTexts()));
const plus=async(month,name,extra)=>{ const col=page.locator('.boardDataRecordListWrap').filter({has:page.locator('.boardTitle',{hasText:new RegExp('^'+month+'$')})}).first(); await col.hover(); await col.locator('.addBoardRecord').click({force:true}); await page.waitForTimeout(3500); await ems.fill({'Opportunity':name,'Expected Revenue':600,'Contact':'TEST QA Customer',...(extra||{})}); return ems.submit(); };
const ids=[]; for (const [m,d] of [['September','2027-03-20'],['October','2027-04-12'],['November','2027-11-05']]) { await ems.list('Leads','Forecast'); await page.waitForTimeout(4000); const f=await plus(m,'TEST UAT CRM verify typed '+m,{'Expected Closing':d}); ids.push(f.rowId); log(m,f.ok,f.rowId,J(f.errors)); }
await page.waitForTimeout(12000);
for(const i of ids) log(J(await api.get('Leads',i,['Opportunity','Expected Closing','Month'])));
