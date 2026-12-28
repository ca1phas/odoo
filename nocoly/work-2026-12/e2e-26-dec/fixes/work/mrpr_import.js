const p = ems.page, shot = n => p.screenshot({path: `shots/mrpr/imp${n}.jpg`, type: 'jpeg', quality: 45});
p.once('dialog', d => d.accept().catch(() => {})); await p.reload({waitUntil: 'domcontentloaded'}); await sleep(2500);
await ems.list('Contact Tags', 'Contact Tags'); await sleep(1500); console.log('open record windows', await p.locator('.recordInfoCon:visible').count());
await p.mouse.click(408, 22); await sleep(1200);
const im = p.locator('li:visible, .MenuItem:visible').filter({hasText: /^\s*Import\s*$/}); console.log('entries called Import', await im.count());
if (await im.count() === 1) { await im.first().click(); await sleep(2500); await shot(1); const inp = p.locator('.mui-dialog-container input[type=file], .Dialog input[type=file], .hap-modal input[type=file], [class*=mport] input[type=file]'); console.log('file inputs in the window', await inp.count()); console.log('window', JSON.stringify((await p.locator('.mui-dialog-dialog:visible, .hap-modal:visible, [class*=mportExcel]:visible, [class*=mport]:visible').allInnerTexts()).map(x => x.replace(/\s+/g, ' ')).slice(0, 2)).slice(0, 700)); }
