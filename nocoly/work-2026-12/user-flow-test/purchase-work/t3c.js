const id='6ac2f5ca-7ebd-40b3-ad0b-cb0659144e03'; const sl=n=>new Promise(r=>setTimeout(r,n));
for(const l of await api.related('Purchase Orders',id,'Order Lines',['Product'])) log(await api.get('Purchase Order Lines',l._rowid,['Description','Printed label']));
await ems.open('Purchase Orders',id,'Requests for Quotation'); await sl(1500);
await page.locator('.icon-print:visible').first().click(); await sl(1500); await ems.shot('b3print');
const items=await page.locator('.ant-dropdown:visible, .Menu:visible, .hap-menu:visible, .printList:visible').allInnerTexts(); log(items.map(x=>x.slice(0,300)));
