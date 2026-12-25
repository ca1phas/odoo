const O='d8ab6986-a97e-46b7-babe-918d7acea1ea';
await ems.open('POS Orders', O); await sleep(1200);
const c=page.getByText('PAY/2026/00466').first(); await c.scrollIntoViewIfNeeded(); const b=await c.boundingBox(); await page.mouse.click(91,b.y+b.height/2); await sleep(900); await ems.shot('fix-m4'); await page.mouse.click(700,5); await sleep(300);
await c.click(); await sleep(2500); const n=await page.locator('.moreBtn').count(); await page.locator('.moreBtn').last().click(); await sleep(900); await ems.shot('fix-m5'); log(n);
