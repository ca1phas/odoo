await page.keyboard.press('Escape'); await sleep(300); const l = await vf().locator('.fixed.inset-0').count(); log(l);
const st = await (async () => { await newForm('POS Payment Methods', 'All'); await sleep(800); const o = {}; for (const n of ['Method Name', 'Payment Type', 'Journal', 'Active', 'Company', 'POS Configs', 'Remarks']) o[n] = await ems.state(n); return o; })(); log(J(st)); log(J(await ems.readForm()));
await ems.cancelNew();
