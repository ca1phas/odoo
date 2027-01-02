import { expect, flows } from '../../lib/test';
import { byHand, enterRole, leaveRole } from '../../lib/role';
const { flow } = flows(__filename);
flow('SMOKE-01', async ({ ems, stored, name, as }) => {
  const title = name('first enquiry'); let id = '';
  await as('Sales Manager', async () => {
    await ems.openList('Leads'); await ems.expectCanAdd(); await ems.expectInMenu('Leads', 'Orders');
    id = await ems.create('Leads', { Opportunity: title }); await ems.expectSaved('Leads', id, { Opportunity: title });
    console.log('buttons', await ems.buttons()); await ems.expectCannotDelete();
    await ems.openList('Leads', 'All Opportunities'); await ems.expectListed(title);
  });
  await stored.until('Leads', id, { Opportunity: title });
});
flow('SMOKE-02', async ({ ems, as }) => {
  await as('POS Cashier', async () => { await ems.openList('Sessions'); console.log('menu', (await ems.menu()).join(', ')); await ems.expectNotInMenu('Employees'); await ems.expectNoAccess('Employees'); });
});

flow('SMOKE-03', async ({ ems, stored, name, day, as }) => {
  const buyer = name('buyer'), product = name('desk'); const c = await ems.create('Contacts', { Name: buyer, Country: 'Malaysia' }, 'Contacts'); await stored.until('Contacts', c, { Name: buyer });
  const p = await ems.create('Products', { Name: product, 'Sales Price': 500, 'Sales Taxes': '10% G' }); await stored.untilRelated('Products', p, 'Variants', 1);
  await as('Sales Manager', async () => {
    await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Expiration: day(10) }); console.log('REF warehouse as Sales Manager: ' + JSON.stringify(await ems.value('Warehouse'))); await ems.fill({ Warehouse: 'Shah Alam Warehouse' }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: product, Quantity: 2 }); const o = await ems.submit();
    await ems.expectSaved('Orders', o, { Status: 'Quotation', Customer: buyer, 'Untaxed Amount': 1000, Total: 1100, Expiration: day(10) });
    console.log('BUTTONS ' + (await ems.buttons()).join(' | ')); console.log('MENU ' + (await ems.recordMenuItems()).join(' | '));
    await ems.expectButtons('Confirm', 'Cancel'); await ems.press('Confirm'); await ems.expectSaved('Orders', o, { Status: 'Sales Order' }); await ems.expectNoButtons('Confirm'); await ems.expectReadOnly('Number');
  });
});
flow('SMOKE-04', async ({ ems, as }) => {
  await ems.openNew('Orders'); console.log('REF warehouse as admin: ' + JSON.stringify(await ems.value('Warehouse')));
  await as('Sales Manager', async () => { await ems.openNew('Orders'); console.log('REF ' + await ems.expectRefused(/Customer/)); });
});
flow('SMOKE-05', async ({ ems, stored, name, as }) => {
  const tag = name('tag'), id = await ems.create('CRM Tags', { 'Tag Name': tag }); await ems.open('CRM Tags', id); await ems.expectCanDelete();
  await as('Sales Manager', async () => { await ems.open('CRM Tags', id); await ems.expectShown({ 'Tag Name': tag }); await ems.expectCannotDelete(); });
  await ems.open('CRM Tags', id); await ems.deleteOwn(tag); expect(await stored.find('CRM Tags', tag)).toHaveLength(0);
});
flow('SMOKE-06', async ({ ems, stored, name }) => {      // Save on the page of a record
  const a = name('tag'), b = name('tag renamed'), id = await ems.create('CRM Tags', { 'Tag Name': a }); await ems.open('CRM Tags', id); await ems.fill({ 'Tag Name': b }); await ems.save();
  await ems.expectSaved('CRM Tags', id, { 'Tag Name': b }); await stored.until('CRM Tags', id, { 'Tag Name': b }); await ems.open('CRM Tags', id); await ems.deleteOwn(b);
});
flow('SMOKE-07', async ({ ems, name, as }) => {          // another choice in a field that is already filled in; nothing is sent
  const who = name('claimant'); await ems.create('Employees', { 'Employee Name': who });
  await as('Employee', async () => { await ems.openNew('Expenses'); console.log('before: ' + await ems.value('Employee')); await ems.fill({ Employee: who }); expect(await ems.value('Employee')).toBe(who); });
});
flow('SMOKE-08', async ({ ems, stored, name }) => {  // refused, corrected, sent again at once: the old message does not count
  const tag = name('tag'); await ems.openNew('CRM Tags'); await ems.expectRefused(/Tag Name/); await ems.closeErrors(); await ems.fill({ 'Tag Name': tag }); const id = await ems.submit();
  await stored.until('CRM Tags', id, { 'Tag Name': tag }); await ems.open('CRM Tags', id); await ems.deleteOwn(tag);
});
flow('SMOKE-09', async ({ ems, name, as }) => {      // a choice that is the default already, a tab on the page of a record, a list without and with the record
  const desk = name('chosen desk'); let id = '';
  await as('Product Manager', async () => {
    id = await ems.create('Products', { Name: desk, 'Product Type': 'Goods', 'Sales Price': 5 }); await ems.expectSaved('Products', id, { 'Product Type': 'Goods' });
    for (const t of ['Attributes & Variants', 'Accounting', 'Stock', 'General Information']) { await ems.tab(t); console.log(t, '→', (await ems.page.locator('.sectionTabItem.active').allInnerTexts()).join(',')); await expect(ems.page.locator('.sectionTabItem.active').filter({ hasText: t }).first()).toBeVisible(); }
    await ems.openList('Products', 'List'); await ems.expectNotListed(desk + ' nowhere'); await expect(ems.expectListed(desk + ' nowhere'), 'a record that is not there is not taken for listed').rejects.toThrow(/stands in the list/);
    await ems.expectListed(desk); await expect(ems.expectNotListed(desk), 'a record that is there is seen').rejects.toThrow(/does not stand/);
  });
});
flow('SMOKE-10', async ({ ems }) => {      // role debug by hand gives the same as the faster way that the tests use
  await ems.openList('Operation Deck', 'Contacts'); const seen: string[][] = [], tabs = async () => (await ems.page.locator('[class*=viewsScroll]').first().innerText()).split(/\s*\n\s*/).filter(Boolean);
  await byHand(ems.page, 'Sales Manager'); try { await ems.openList('Operation Deck', 'Contacts'); seen.push(await tabs(), (await ems.menu()).sort()); } finally { await leaveRole(ems.page); }
  await enterRole(ems.page, 'Sales Manager'); try { await ems.openList('Operation Deck', 'Contacts'); seen.push(await tabs(), (await ems.menu()).sort()); } finally { await leaveRole(ems.page); }
  await ems.openList('Operation Deck', 'Contacts'); console.log(JSON.stringify(seen[0]), seen[1].length, 'screens; as admin again:', (await tabs()).length);
  expect(seen[0]).toEqual(['CRM', 'Sales', 'Contacts']); expect(seen[2]).toEqual(seen[0]); expect(seen[3]).toEqual(seen[1]); expect((await tabs()).length, 'the admin sees all pages again').toBeGreaterThan(10);
});
flow('SMOKE-11', async ({ ems, stored, as }) => {      // nothing is stored: a draft bill is not in the first list of Invoices; several choices stay open over the next field
  const bill = (await stored.find('Invoices', 'CROSS-TEST01020618 03 vendor', ['Type', 'Status'])).find(r => r.Type === 'Vendor Bill' && r.Status === 'Draft'); expect(bill, 'a draft bill of an earlier run').toBeTruthy();
  await as('Accountant', async () => { await ems.open('Invoices', bill!.rowId); console.log('opened through', ems.page.url().split('/')[6]); await ems.set('Invoice Date', '2027-01-02'); });
  await as('Purchase User', async () => { await ems.open('Invoices', bill!.rowId); await ems.expectShown({ Type: 'Vendor Bill' }); await ems.expectReadOnly('Number'); });
  await as('Product Manager', async () => { await ems.openNew('Products'); await ems.fill({ Name: 'not stored', 'Product Type': 'Goods', 'Sales Taxes': '10% G', 'Sales Price': 480, 'Purchase Taxes': '10% G', Cost: 20 }); await ems.expectShown({ 'Sales Taxes': /10% G/, 'Sales Price': 480, 'Purchase Taxes': /10% G/ }); });
});
flow('SMOKE-12', async ({ ems, stored, as }) => {
  for (const ref of ['P01035', 'P01045']) {           // RM 1.1 million each: they stood in the figures of the Purchase Dashboard. Only orders of our own trial vendors
    const po = (await stored.find('Purchase Orders', ref, ['Order Reference', 'Vendor', 'Status', 'Total'])).find(p => p['Order Reference'] === ref); expect(po?.Vendor, `${ref} is an order of a trial vendor`).toMatch(/^PURCHASE-TEST/); console.log(ref, po!.Status, po!.Total);
    if (po!.Status !== 'Cancelled') { await ems.open('Purchase Orders', po!.rowId); await ems.press('Cancel'); await stored.until('Purchase Orders', po!.rowId, { Status: 'Cancelled' }); }
  }
  await as('CEO', async () => { for (const p of ['Production Dashboard', 'Purchase Dashboard', 'Purchase Matching']) { await ems.openList(p); await ems.page.screenshot({ path: `results/page-${p.replace(/ /g, '-')}.png` }); } });
});
flow('SMOKE-13', async ({ ems, stored, as }) => {      // the tab bar has two copies, and scrolling makes one of them go
  const lead = (await stored.find('Leads', 'CRM-TEST01020823 02 fitting deal', ['Opportunity'])).find(r => r.Opportunity === 'CRM-TEST01020823 02 fitting deal'); expect(lead, 'the opportunity of an earlier run').toBeTruthy();
  const all = (await stored.find('Orders', 'CRM-TEST01020823 02 buyer', ['Customer'])).filter(r => r.Customer.includes('CRM-TEST01020823 02')); expect(all.length, 'the order of an earlier run').toBeGreaterThan(0);      // a listing does not give the opportunity, the record does
  const o = { rowId: all[0].rowId, ...(await stored.get('Orders', all[0].rowId, ['Customer', 'Opportunity']))! } as Record<string, string>; console.log(JSON.stringify(o), lead!.Opportunity); expect(o.Opportunity, 'the order knows its opportunity').toMatch(/\S/);
  for (const role of ['Salesperson - Personal Pipeline', 'Sales Manager']) await as(role, async () => {
    await ems.open('Orders', o!.rowId); for (const t of ['Other Info', 'Order Lines', 'Other Info']) await ems.tab(t); await ems.open('Orders', o!.rowId); await ems.expectShown({ Customer: o!.Customer, Opportunity: o!.Opportunity }); await ems.expectShown({ 'Untaxed Amount': /\d/, Opportunity: o!.Opportunity });
  });
});
flow('SMOKE-14', async ({ ems, stored, as }) => {      // each button of each group is found, five times over; nothing is pressed
  const o = (await stored.find('Orders', 'SMOKE-TEST', ['Status'])).find(r => r.Status === 'Sales Order'); expect(o, 'a confirmed order of an earlier run').toBeTruthy();
  await as('Sales Manager', async () => {
    await ems.open('Orders', o!.rowId); const all = await ems.buttons(); console.log(all.join(' | ')); expect(all.length).toBeGreaterThan(3);
    for (let i = 0; i < 5; i++) for (const b of all) { const at = await (ems as any).find(b); expect(await at.innerText()).toContain(b); await ems.closeMenu(); await ems.open('Orders', o!.rowId); if (i && all.indexOf(b) > 2) break; }
    await expect((ems as any).find('Nothing like this')).rejects.toThrow(/No button/);
  });
});
flow('SMOKE-15', async ({ ems, stored, name, as }) => {      // after a line was added the record is opened again: HAP's bar with the restored content does not stop the buttons
  const p = name('panel'); await stored.untilRelated('Products', await ems.create('Products', { Name: p, 'Sales Price': 10, 'Track Inventory': true }), 'Variants', 1);
  await as('Inventory User', async () => {
    await ems.openNew('Transfers'); await ems.fill({ 'Operation Type': 'Shah Alam: Receipts' }); const id = await ems.submit(); await ems.open('Transfers', id);
    await ems.addRow('Operations', { Product: p, Demand: 3 }); await ems.open('Transfers', id); await ems.press('Mark as To Do'); await ems.expectSaved('Transfers', id, { Status: 'Ready' });
    await ems.open('Transfers', id); await ems.press('Cancel Transfer'); await ems.expectSaved('Transfers', id, { Status: 'Cancelled' });
  });
});
flow('SMOKE-16', async ({ ems, stored }) => {      // records whose title is a date, a number or a person are opened from a list too
  for (const s of ['Currency Rates', 'Employee Versions', 'Expense Limits', 'Default Warehouses', 'Time Off', 'Journal Items']) {
    const o = (await stored.find(s, ''))[0]; if (!o) { console.log(s, 'no record'); continue; } await ems.open(s, o.rowId); console.log(s, 'opened', ems.page.url().includes('/row/')); expect(ems.page.url()).not.toContain('/row/');
  }
});
