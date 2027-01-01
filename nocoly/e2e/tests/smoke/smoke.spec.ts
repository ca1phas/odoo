import { expect, flows } from '../../lib/test';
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
