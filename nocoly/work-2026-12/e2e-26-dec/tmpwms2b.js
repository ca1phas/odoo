const page1 = ems.page;
// the button + of a table of related records: do the work in the window of the new line
const newLine = async (table, child, work) => {
  const keep = ems.cur, { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({has: page1.locator('.icon-plus, .icon-add')}).first().click();
  await page1.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000); ems.cur = L.wsMeta(child); try { return await work(); } finally { ems.cur = keep; }
};
// what a picker offers, without choosing
const offered = async (field, word) => {
  const { loc } = await ems.item(field), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0) === 0;
await T.step(4, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await ems.open('Transfers', T.need('receipt'));
  const have = (await api.related('Transfers', S.receipt, 'Operations', ['Product'])).map(x => x.Product);
  if (!have.includes(N.bracket)) c.saved('bracket', await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': N.bracket, 'Demand': 100, 'Unit': 'Units'}); return ems.submit(); }));
  if (!have.includes(N.hinge)) await newLine('Operations', 'Stock Moves', async () => {
    await ems.fill({'Product': N.hinge, 'Demand': 2}); S.unitList = (await offered('Unit')).join(', '); await ems.fill({'Unit': B.carton}); const r = await ems.submit(); c.saved('hinge', r); return r;
  });
  c.eq('units offered for the hinge', S.unitList, `Units, ${B.carton}`);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.bracket, 'Demand': 100, 'Unit': 'Units'}, {'Product': N.hinge, 'Demand': 2, 'Unit': B.carton}], {secs: 30});
  await c.until('Transfers', S.receipt, {'Weight': 54.8}, 60); await ems.reload(); await ems.tab('Additional Info'); await c.form({'Weight': /^54\.80?\b/});
}, {limit: 200});
await T.step(5, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Draft') { const p = await ems.press('Mark as To Do'); c.ok('no error', !(p.errors || []).length, (p.errors || []).join(' ')); }
  await c.until('Transfers', S.receipt, {'Status': 'Ready'}, 60);
  await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': N.bracket, 'Quantity': 100, 'Unit': 'Units', 'To': `${B.MA}/Stock`}, {'Product': N.hinge, 'Quantity': 2, 'Unit': B.carton, 'To': `${B.MA}/Stock`}], {secs: 60});
  await c.until('Product Variants', S.bracketV, {'On Hand': zero, 'Forecasted': 100}, 60); await c.until('Product Variants', S.hingeV, {'On Hand': zero, 'Forecasted': 24}, 60);
  await ems.reload(); await c.form({'Status': 'Ready'});
}, {limit: 240});
