const P='bfaa9457-8c7f-40e9-9dc6-622b3d7167c7', O='d8ab6986-a97e-46b7-babe-918d7acea1ea';
await ems.open('POS Payments', P, 'All'); await page.locator('.moreBtn').last().click(); await sleep(900); await ems.shot('fix-m1'); await page.mouse.click(700,5);
await ems.list('POS Payments','All'); await sleep(1500);
await page.getByText('PAY/2026/00466').first().hover(); const b=await page.getByText('PAY/2026/00466').first().boundingBox(); await page.mouse.click(258,b.y+b.height/2); await sleep(900); await ems.shot('fix-m2'); 
await page.mouse.click(700,5);
await ems.open('POS Orders', O); await ems.tab('Payments').catch(()=>{}); await sleep(1500);
const c=page.getByText('PAY/2026/00466').first(); await c.scrollIntoViewIfNeeded(); await c.hover(); await sleep(500); await ems.shot('fix-m3');
