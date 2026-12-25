globalThis.C2='88fa4232-0f49-424d-9d7f-8f80823ff6a6';
await ems.open('Orders',C2); for(let i=0;i<12;i++){ const r=await ems.rows('Order Lines').catch(()=>[]); if(r&&r.length) break; await ems.page.waitForTimeout(1500);} await ems.page.waitForTimeout(2500);
log(await ems.editRow('Order Lines',1,{'Combo Choices':['TEST UAT SALES Chair']}).catch(e=>String(e).slice(0,300))); await ems.shot('combo-pick');
