import { expect, flows, World } from '../../lib/test';
import { screen } from '../../lib/data';
const { flow, blocked } = flows(__filename);
const PO = 'Purchase Orders', VP = 'Vendor Pricelists';

/** admin: a vendor and a product (with its variant) of this run */
async function setup({ ems, stored, name }: World, tag = '') {
  const vendor = name('vendor' + tag), product = name('goods' + tag);
  await ems.create('Contacts', { Name: vendor, Country: 'Malaysia' }, 'Contacts');
  const p = await ems.create('Products', { Name: product, Cost: 80, 'Purchase Taxes': '10% G' });
  await stored.untilRelated('Products', p, 'Variants', 1);
  return { vendor, product };
}
async function request({ ems }: World, vendor: string, product: string, line: Record<string, string | number> = {}, head: Record<string, string> = {}) {
  await ems.openNew(PO); await ems.fill({ Vendor: vendor, ...head }); await ems.tab('Order Lines');
  await ems.addRow('Order Lines', { Product: product, Quantity: 2, ...line }); return ems.submit();
}
const price = ({ ems }: World, vendor: string, product: string, v: Record<string, string | number>) => ems.create(VP, { Vendor: vendor, Product: product, ...v });
async function confirm({ ems }: World, id: string) {
  await ems.open(PO, id); await ems.press('Confirm Order'); await ems.expectSaved(PO, id, { Status: 'Purchase Order' });
}

flow('PURCHASE-01', async (w) => {
  const { ems, stored, as } = w; const { vendor, product } = await setup(w);
  await price(w, vendor, product, { Quantity: 1, 'Unit Price': 100, 'Delivery Lead Time': 7 });
  const id = await as('Purchase User', async () => {
    const id = await request(w, vendor, product);
    await ems.expectSaved(PO, id, { Status: 'RFQ', 'Untaxed Amount': 200, Taxes: 20, Total: 220, 'Billing Status': 'Nothing to Bill' });
    await ems.expectNoButtons('Create Bill', 'Approve Order');
    await ems.press('Confirm Order'); await ems.expectSaved(PO, id, { Status: 'Purchase Order', 'Receipt Status': 'Not Received' });
    await ems.expectNoButtons('Confirm Order');
    return id;
  });
  const r = await stored.untilRelated(PO, id, 'Receipts', 1, ['Status']);
  await stored.until('Transfers', r[0].rowId, { Status: 'Ready' });
  const o = (await stored.get(PO, id, ['Order Deadline', 'Expected Arrival', 'Confirmation Date']))!;
  expect(o['Confirmation Date']).not.toBe('');
  const plus7 = new Date(Date.parse(o['Order Deadline'].slice(0, 10) + 'T00:00:00Z') + 7 * 864e5).toISOString().slice(0, 10);
  expect(o['Expected Arrival'].slice(0, 10), `7 days after ${o['Order Deadline']}`).toBe(plus7);
});

flow('PURCHASE-02', async (w) => {
  const { ems, stored, day, as } = w; const { vendor, product } = await setup(w);
  await price(w, vendor, product, { Quantity: 1, 'Unit Price': 100 });
  await price(w, vendor, product, { Quantity: 50, 'Unit Price': 90, 'Discount (%)': 5 });
  await price(w, vendor, product, { Quantity: 1, 'Unit Price': 70, 'Start Date': day(-40), 'End Date': day(-10) });
  await as('Purchase User', async () => {
    const a = await request(w, vendor, product, { Quantity: 49 });
    await ems.expectSaved(PO, a, { 'Untaxed Amount': 4900, Total: 5390 });
    const b = await request(w, vendor, product, { Quantity: 50 });
    await ems.expectSaved(PO, b, { 'Untaxed Amount': 4275, Total: 4702.5 });
  });
});

flow('PURCHASE-03', async (w) => {
  const { ems, stored, day, as } = w; const { vendor, product } = await setup(w);
  const id = await as('Purchase Administrator', async () => {
    const refuse = async (values: Record<string, string | number>, why: RegExp) => {
      await ems.openNew(VP); await ems.fill({ Vendor: vendor, Product: product, ...values }); await ems.expectRefused(why); await ems.closeErrors();
    };
    await refuse({ 'Unit Price': 60, 'Start Date': day(10), 'End Date': day(1) }, /The end date cannot be before the start date/);
    await refuse({ 'Unit Price': -5 }, /at least 0|correct|not less|minimum/i);
    await refuse({ 'Unit Price': 5, 'Discount (%)': 150 }, /100|correct|maximum/i);
    const id = await price(w, vendor, product, { Quantity: 1, 'Unit Price': 60, 'Start Date': day(1), 'End Date': day(1) });
    await ems.open(VP, id); await ems.set('Unit Price', 65); await ems.save(); await ems.expectSaved(VP, id, { 'Unit Price': 65 });
    return id;
  });
  await stored.until(VP, id, { 'Unit Price': 65, 'End Date': day(1) });
});

flow('PURCHASE-04', async (w) => {
  const { ems, stored, as } = w; const { vendor, product } = await setup(w);
  const id = await price(w, vendor, product, { Quantity: 1, 'Unit Price': 100 });
  await as('Purchase User', async () => {
    await ems.openList(VP); await ems.expectCannotAdd(); await ems.expectInMenu(VP);
    await ems.open(VP, id); await ems.expectShown({ 'Unit Price': 100 }); await ems.expectReadOnly('Unit Price', 'Vendor', 'Quantity'); await ems.expectCannotDelete();
  });
  await stored.until(VP, id, { 'Unit Price': 100 });
});

flow('PURCHASE-05', async (w) => {
  const { ems, stored, as } = w; const { vendor, product } = await setup(w);
  await price(w, vendor, product, { Quantity: 1, 'Unit Price': 100 });
  const [id, control] = await as('Purchase User', async () => {
    await ems.openNew(PO); await ems.expectRefused(/Vendor|correct/i); await ems.closeErrors();
    await ems.openNew(PO); await ems.fill({ Vendor: vendor }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Quantity: 1 });
    await ems.expectRefused(/Product|required|correct/i); await ems.closeErrors();
    await ems.openNew(PO); await ems.fill({ Vendor: vendor }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: product, Quantity: 1, 'Discount (%)': 150 });
    await ems.expectRefused(/100|correct|maximum/i); await ems.closeErrors();
    const id = await request(w, vendor, product, { Quantity: 0, 'Unit Price': 0 });
    await ems.expectSaved(PO, id, { Status: 'RFQ', Vendor: vendor });
    return [id, await request(w, vendor, product, { Quantity: 1 })];
  });
  // saved after the first: once the automation has priced this one, it has had the first one too
  await stored.until(PO, control, { 'Untaxed Amount': 100 }, 120_000);
  await stored.untilRelated(PO, id, 'Order Lines', 1);
  const o = (await stored.get(PO, id, ['Total']))!; expect(Number(o.Total || 0), 'total of a line with quantity 0').toBe(0);
  const l = (await stored.related(PO, id, 'Order Lines', ['Quantity']))[0];
  expect(Number(l.Quantity), 'the quantity typed as 0 stays 0').toBe(0);
});

flow('PURCHASE-06', async (w) => {
  const { ems, stored, seen, as } = w; const { vendor, product } = await setup(w);
  const id = await as('Purchase User', async () => {
    const id = await request(w, vendor, product, { Quantity: 3, 'Unit Price': 80 });
    await confirm(w, id); await ems.expectNoButtons('Create Bill');
    const r = await seen.untilRelated(PO, id, 'Receipts', 1, ['Status']);
    await seen.until('Transfers', r[0].rowId, { Status: 'Ready' }, 180_000);            // reserving runs in the background
    await ems.open('Transfers', r[0].rowId); await ems.expectShown({ Status: 'Ready' }); await ems.press('Validate');
    await ems.expectSaved('Transfers', r[0].rowId, { Status: 'Done' });
    await ems.expectSaved(PO, id, { 'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills' }, );
    await ems.expectButtons('Create Bill'); await ems.press('Create Bill');
    await ems.expectSaved(PO, id, { 'Billing Status': 'Fully Billed' });
    return id;
  });
  const l = await stored.related(PO, id, 'Order Lines', ['Received Qty', 'Billed Qty']);
  expect([Number(l[0]['Received Qty']), Number(l[0]['Billed Qty'])]).toEqual([3, 3]);
  const b = await stored.untilRelated(PO, id, 'Bills', 1);
  await stored.until('Invoices', b[0].rowId, { Type: 'Vendor Bill', Status: 'Draft', Total: 264 });
});

flow('PURCHASE-07', async (w) => {
  const { ems, stored, as } = w; const { vendor, product } = await setup(w);
  const id = await as('Purchase User', async () => {
    const id = await request(w, vendor, product, { 'Unit Price': 80 });
    await confirm(w, id);
    await ems.press('Cancel'); await ems.expectSaved(PO, id, { Status: 'Cancelled' }); await ems.expectNoButtons('Confirm Order', 'Create Bill', 'Cancel');
    await ems.expectButtons('Set to Draft'); await ems.press('Set to Draft'); await ems.expectSaved(PO, id, { Status: 'RFQ' });
    await ems.press('Confirm Order'); await ems.expectSaved(PO, id, { Status: 'Purchase Order' });
    return id;
  });
  await stored.untilRelated(PO, id, 'Receipts', 2);
  await expect.poll(async () => (await stored.related(PO, id, 'Receipts', ['Status'])).map(x => x.Status).sort(), { message: 'the old receipt cancelled, a new one ready', timeout: 180_000, intervals: [3000] }).toEqual(['Cancelled', 'Ready']);
});

flow('PURCHASE-08', async (w) => {
  const { ems, stored, seen, as } = w; const { vendor, product } = await setup(w);
  const id = await request(w, vendor, product, { 'Unit Price': 80 });
  await as('Purchase Administrator', async () => {
    await confirm(w, id); await ems.press('Lock'); await ems.expectSaved(PO, id, { Locked: 'on' });
    await ems.expectNoButtons('Cancel', 'Lock'); await ems.expectButtons('Unlock');
  });
  await as('Purchase User', async () => { await ems.open(PO, id); await ems.expectShown({ Locked: 'on' }); await ems.expectNoButtons('Unlock', 'Cancel'); });
  await as('Purchase Administrator', async () => {
    await ems.open(PO, id); await ems.press('Unlock'); await seen.until(PO, id, { Locked: v => v !== 'on' }); await ems.open(PO, id); await ems.expectButtons('Cancel', 'Lock');
  });
  await stored.until(PO, id, { Status: 'Purchase Order' });
});
flow('PURCHASE-09', async (w) => {
  const { ems, stored, seen, as } = w;
  const c = await stored.find('Companies', 'NOCOLY', ['Purchase Approval Minimum Amount']);
  expect(c[0]?.['Purchase Approval Minimum Amount'] ?? '', 'precondition: no approval limit is set').toBe('');
  const { vendor, product } = await setup(w);
  let id = '';
  try {
    await as('Purchase User', async () => {
      id = await request(w, vendor, product, { Quantity: 100, 'Unit Price': 10000 });
      await ems.expectSaved(PO, id, { Total: 1100000 });
      await confirm(w, id); await ems.expectNoButtons('Approve Order', 'Refuse Order');
    });
    const ref = (await stored.get(PO, id, ['Order Reference']))!['Order Reference'];
    await as('CEO', async () => {
      await seen.until(PO, id, { Status: 'Purchase Order' });
      await ems.open(PO, id); await ems.expectShown({ Status: 'Purchase Order' }); await ems.expectNoButtons('Approve Order', 'Refuse Order');
      await ems.openList(PO, 'All'); await ems.expectListed(ref);
      await ems.openList(PO, 'To Approve'); await ems.expectNotListed(ref);
    });
  } finally {
    // admin: the large order of this run never stays confirmed, however far the flow got
    if (id) { await ems.open(PO, id); await ems.press('Cancel'); await stored.until(PO, id, { Status: 'Cancelled' }); }
  }
});

blocked('PURCHASE-10');

flow('PURCHASE-11', async (w) => {
  const { ems, stored, as } = w; const { vendor, product } = await setup(w);
  const id = await request(w, vendor, product, { 'Unit Price': 80 });
  await as('CEO', async () => {
    await ems.openList(PO); await ems.expectCannotAdd();
    await ems.open(PO, id); await ems.expectShown({ Vendor: vendor, Total: 176 }); await ems.expectNoButtons('Confirm Order', 'Cancel', 'Send RFQ', 'Create Bill', 'Duplicate'); await ems.expectCannotDelete();
    await ems.openList(VP); await ems.expectCannotAdd();
  });
  await stored.until(PO, id, { Status: 'RFQ' });
});

flow('PURCHASE-12', async (w) => {
  const { ems, stored, as } = w; const { vendor, product } = await setup(w);
  const id = await request(w, vendor, product, { 'Unit Price': 80 });
  await as('Inventory User', async () => {
    await ems.openList(PO); await ems.expectCannotAdd(); await ems.expectInMenu(PO); await ems.expectNotInMenu('Purchase Matching', 'Purchase Dashboard');
    await ems.open(PO, id); await ems.expectShown({ Vendor: vendor, Status: 'RFQ' }); await ems.expectNoButtons('Confirm Order', 'Cancel', 'Send RFQ', 'Create Bill', 'Print RFQ'); await ems.expectCannotDelete();
    await ems.openList(VP); await ems.expectCannotAdd();
  });
  await stored.until(PO, id, { Status: 'RFQ' });
});

flow('PURCHASE-13', async (w) => {
  const { ems, as } = w; const { vendor, product } = await setup(w);
  const id = await request(w, vendor, product, { 'Unit Price': 80 });
  await as('Accountant', async () => {
    await ems.openList(PO); await ems.expectCannotAdd(); await ems.expectNotInMenu(VP);
    await ems.open(PO, id); await ems.expectShown({ Vendor: vendor, Total: 176 }); console.log('Accountant buttons', (await ems.buttons()).join(' | ')); await ems.expectCannotDelete();
    await ems.expectNoAccess(VP);
  });
});

flow('PURCHASE-14', async ({ ems, as }) => {
  await as('HR Officer', async () => {
    await ems.openList('Contacts'); await ems.expectNotInMenu(PO, VP, 'Purchase Matching', 'Purchase Dashboard');
    await ems.expectNoAccess(PO); await ems.expectNoAccess(VP); await ems.expectNoAccess('Purchase Order Lines');
  });
});

flow('PURCHASE-15', async (w) => {
  const { ems, stored, name, as } = w; const { vendor, product } = await setup(w); const ref = name('quote');
  const [a, b] = await as('Purchase User', async () => {
    const a = await request(w, vendor, product, { 'Unit Price': 80 }, { 'Vendor Reference': ref });
    const b = await request(w, vendor, product, { 'Unit Price': 80 }, { 'Vendor Reference': ref });
    await ems.open(PO, a); await ems.expectButtons('Duplicate'); await ems.press('Duplicate');
    return [a, b];
  });
  await stored.untilRelated(PO, a, 'Possible duplicates', 1); await stored.untilRelated(PO, b, 'Possible duplicates', 1);
  let all: Record<string, string>[] = [];
  // HAP's keyword search is loose (it also returns vendors of earlier runs with a like name): keep this vendor's orders only
  await expect.poll(async () => (all = (await stored.find(PO, vendor, ['Vendor', 'Vendor Reference'])).filter(x => x.Vendor.includes(vendor))).length, { message: 'two requests and one copy', timeout: 45_000 }).toBe(3);
  const copy = all.filter(x => x.rowId !== a && x.rowId !== b)[0];
  await stored.until(PO, copy.rowId, { Vendor: vendor, 'Vendor Reference': '', Status: 'RFQ', Total: 176 });
  await stored.untilRelated(PO, copy.rowId, 'Order Lines', 1);
});

flow('PURCHASE-16', async (w, info) => {
  const { ems, as } = w;
  await as('Purchase User', async () => {
    await ems.openList(PO); await ems.expectCanAdd(); await ems.expectInMenu('Purchase Matching', 'Purchase Dashboard');
    for (const [p, words] of [['Purchase Matching', ['Order lines to bill', 'Bill lines not matched']], ['Purchase Dashboard', ['Open requests', 'Spent by month']]] as const) {
      await ems.openList(p);
      await expect(ems.page, `${p} opens`).toHaveURL(new RegExp(screen(p).id));
      for (const t of words) await expect(ems.page.getByText(t, { exact: true }).filter({ visible: true }).first(), `${p} shows "${t}"`).toBeVisible({ timeout: 45_000 });
      await info.attach(p, { body: await ems.page.screenshot(), contentType: 'image/png' });
    }
  });
});
