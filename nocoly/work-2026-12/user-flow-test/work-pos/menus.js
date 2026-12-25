// row menu of the first payment in the order's table and of the opened payment
globalThis.payMenus = async function(oid){
  await ems.open('POS Orders', oid); await ems.tab('Payments').catch(()=>{}); await sleep(1500);
  await ems.shot('fix-ord-'+oid.slice(0,4)); return (await page.locator('body').innerText()).match(/POS Payments[\s\S]{0,300}/)?.[0];
};
log(await payMenus('d8ab6986-a97e-46b7-babe-918d7acea1ea'));
