const P='bfaa9457-8c7f-40e9-9dc6-622b3d7167c7', O='d8ab6986-a97e-46b7-babe-918d7acea1ea';
await ems.open('POS Payments', P, 'All'); log('record menu, view All:', await recMenu());
await ems.list('POS Payments','All'); await sleep(1500);
const row=page.locator('.scrollInTable, .mdyTable, .sheetViewTable').first();
await page.getByText('PAY/2026/00466').first().hover(); await sleep(500); await ems.shot('fix-list');
log(await page.evaluate(()=>[...document.querySelectorAll('i,span,div')].filter(e=>/icon-(more|task-point)/.test(e.className)&&e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return e.className.toString().slice(0,60)+' '+Math.round(r.x)+','+Math.round(r.y)}).slice(0,12)));
