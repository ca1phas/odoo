import { expect, flows, World } from '../../lib/test';
const { flow, blocked } = flows(__filename);
const SM = 'Sales Manager', SP = 'Salesperson - Personal Pipeline', WH = 'Shah Alam Warehouse';

async function customer({ ems, stored, name }: World) {
  const n = name('buyer'), id = await ems.create('Contacts', { Name: n, Country: 'Malaysia' }, 'Contacts'); await stored.until('Contacts', id, { Name: n }); return n;
}
async function product({ ems, stored, name }: World, word = 'desk', price = 500, tax = '10% G', type = 'Goods') {
  const n = name(word), id = await ems.create('Products', { Name: n, 'Product Type': type, 'Sales Price': price, 'Sales Taxes': tax });
  await stored.untilRelated('Products', id, 'Variants', 1); return n;
}
type Line = Record<string, string | number>;
/** A new quotation made through the form, by whoever is active. */
async function quotation({ ems }: World, buyer: string, lines: Line[], more: Record<string, string> = {}) {
  await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Warehouse: WH, ...more });
  if (lines.length) { await ems.tab('Order Lines'); for (const l of lines) await ems.addRow('Order Lines', l); }
  return ems.submit();
}

flow('SALES-01', async (w) => {
  const { ems, stored, day, as, also } = w;
  const buyer = await customer(w), desk = await product(w), work = await product(w, 'assembly', 80, '8% S', 'Service');
  const id = await as(SM, async () => {
    await also('a new quotation does not ask which hours to bill', async () => { await ems.openNew('Orders'); await ems.expectHidden('Timesheets Period: Start Date', 'Timesheets Period: End Date'); });
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 2 }, { Product: work, Quantity: 2 }]);
    await ems.expectSaved('Orders', id, { Status: 'Quotation', 'Untaxed Amount': 1160, Tax: 112.8, Total: 1272.8, Expiration: day(30) });
    await ems.expectCannotDelete();   // BUSINESS-RULES.md DEL-01: documents are cancelled, not deleted
    await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order', 'Quotation/Order Date': /\d{4}/ });
    await ems.expectNoButtons('Confirm'); await ems.expectReadOnly('Customer', 'Pricelist', 'Warehouse'); await ems.expectHidden('Expiration');
    return id;
  });
  await stored.untilRelated('Orders', id, 'Deliveries', 1);
});

flow('SALES-02', async (w) => {
  const { ems, stored, as, also } = w;
  const buyer = await customer(w), work = await product(w, 'visit', 150, '8% S', 'Service');
  const id = await as(SP, async () => {
    await ems.openNew('Orders'); await ems.fill({ Customer: buyer }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: work, Quantity: 1 });
    const start = await ems.value('Warehouse'); console.log('SALES-02 warehouse on a new quotation: ' + JSON.stringify(start));
    if (!start) { await ems.expectRefused(/Warehouse|correctly/); await ems.closeErrors(); await ems.fill({ Warehouse: WH }); }
    const id = await ems.submit();
    await ems.expectSaved('Orders', id, { Status: 'Quotation', Total: 162 });
    await ems.press('Mark as Sent'); await ems.expectSaved('Orders', id, { Status: 'Quotation Sent' }); await ems.expectNoButtons('Mark as Sent');
    await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order' });
    await also('the salesperson cannot delete an order', () => ems.expectCannotDelete());
    return id;
  });
  await stored.until('Orders', id, { Status: 'Sales Order' });
});

flow('SALES-03', async (w) => {
  const { ems, stored, as } = w;
  const buyer = await customer(w);
  const id = await as(SM, async () => {
    await ems.openNew('Orders'); await ems.fill({ Warehouse: WH }); await ems.expectRefused(/Customer/); await ems.closeErrors();
    await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Warehouse: WH }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Quantity: 1 });
    await ems.expectRefused(/Product|Order Lines|correctly/); await ems.closeErrors();
    const id = await quotation(w, buyer, []);
    await ems.expectSaved('Orders', id, { Status: 'Quotation', Total: (v) => v === '' || parseFloat(v.replace(/[^\d.-]/g, '')) === 0 });
    await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order' });
    return id;
  });
  await stored.until('Orders', id, { Status: 'Sales Order' });
});

flow('SALES-04', async (w) => {
  const { ems, stored, as, also } = w;
  const buyer = await customer(w), desk = await product(w);
  const id = await as(SM, async () => {
    await also('a line discount of 150 is refused', async () => {
      await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Warehouse: WH }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: desk, Quantity: 1, Discount: 150 });
      await ems.expectRefused(/correct|100|Discount/); await ems.closeErrors();
    });
    await also('a prepayment of 130 percent is refused', async () => {
      await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Warehouse: WH, 'Prepayment Percentage': 130 });
      await ems.expectRefused(/Prepayment percentage must be a valid percentage/); await ems.closeErrors();
    });
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 2 }]);
    await ems.expectSaved('Orders', id, { Total: 1100 });
    await ems.press('Apply Discount', { fill: { 'Discount Type': 'Global Discount (%)', 'Discount Value': 150 }, stop: true });
    await ems.expectRefused(/percentage cannot be more than 100/i); await ems.closeErrors();
    await ems.open('Orders', id);
    await ems.press('Apply Discount', { fill: { 'Discount Type': 'Global Discount (%)', 'Discount Value': 10 } });
    await ems.expectSaved('Orders', id, { Total: 990 });
    return id;
  });
  await stored.until('Orders', id, { Total: 990 });
});

flow('SALES-05', async (w) => {
  const { ems, stored, as } = w;
  const buyer = await customer(w), desk = await product(w);
  const id = await as(SM, async () => {
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 2.5 }, { Product: desk, Quantity: 0 }, { Product: desk, Quantity: 3, 'Unit Price': 0 }, { Product: desk, Quantity: -1 }]);
    await ems.expectSaved('Orders', id, { 'Untaxed Amount': 750, Tax: 75, Total: 825 });
    return id;
  });
  const lines = await stored.related('Orders', id, 'Order Lines', ['Quantity', 'Unit Price']);
  expect(lines.map(l => `${+l.Quantity}@${+l['Unit Price']}`).sort()).toEqual(['-1@500', '0@500', '2.5@500', '3@0']);
});

flow('SALES-06', async (w) => {
  const { ems, stored, name, as } = w;
  const buyer = await customer(w), desk = await product(w), list = name('dealer prices');
  const id = await as(SM, async () => {
    await ems.openNew('Pricelists'); await ems.fill({ 'Pricelist Name': list });
    await ems.addRow('Rules', { Product: desk, Apply: 'Fixed Price', 'Fixed Price': 450 });
    await ems.addRow('Rules', { Product: desk, Apply: 'Fixed Price', 'Fixed Price': 400, 'Min. Quantity': 5 });
    const pl = await ems.submit(); await stored_rules(ems, pl);
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 2 }, { Product: desk, Quantity: 6 }], { Pricelist: list });
    await ems.expectSaved('Orders', id, { Pricelist: list, 'Untaxed Amount': 3300, Total: 3630 }, 90_000);
    return id;
  });
  const lines = await stored.related('Orders', id, 'Order Lines', ['Quantity', 'Unit Price']);
  expect(lines.map(l => `${+l.Quantity}@${+l['Unit Price']}`).sort()).toEqual(['2@450', '6@400']);
});
/** The price list opens with its two rules before an order uses it. */
async function stored_rules(ems: World['ems'], id: string) { await ems.open('Pricelists', id); await expect.poll(() => ems.rowsShown('Rules')).toBe(2); }

flow('SALES-07', async (w) => {
  const { ems, stored, name, day, as, also } = w;
  await as(SM, async () => {
    const text = async () => (await ems.complaints()).join(' | ');
    const attempt = async (what: string, rule: Record<string, string | number>, why?: RegExp) => {
      await ems.openNew('Pricelists'); await ems.fill({ 'Pricelist Name': name(what) }); await ems.addRow('Rules', {}); await ems.openRow('Rules', 1); await ems.fill(rule, 'Price Rules');
      // the reason stands in the window of the line while the line is open
      if (why) await also(`${what}: the reason is said`, () => expect.poll(text, { timeout: 8_000 }).toMatch(why));
      await ems.page.screenshot({ path: `test-results/sales-07-${what.replace(/ /g, '-')}-typed.png` });
      await ems.closeRow(); const said = await ems.expectRefused(/correct|Rules|should|Fixed Price/); console.log(`SALES-07 ${what}, after Submit: ${said}`);
      if (!why) await also(`${what}: the line marks the missing field`, async () => {      // BUSINESS-RULES.md N38: a required field. The message after Submit names only the table
        await ems.closeErrors(); await ems.openRow('Rules', 1);
        await expect.poll(async () => [await ems.field('Fixed Price', 'Price Rules').innerText(), await text()].join(' | '), { message: 'a red star on Fixed Price, or a message naming it', timeout: 10_000 }).toMatch(/^\s*\*|fill in Fixed Price/i);
        await ems.closeRow();
      });
      await ems.closeErrors();
    };
    await attempt('no fixed price', { Apply: 'Fixed Price' });
    await attempt('end before start', { Apply: 'Fixed Price', 'Fixed Price': 10, 'Start Date': day(10), 'End Date': day(1) }, /end date should be after the start date/i);
    await attempt('margins in wrong order', { Apply: 'Discount', Discount: 5, 'Min. Margin': 50, 'Max. Margin': 10 }, /minimum margin should be lower/i);
  });
  expect((await stored.find('Pricelists', name(''))).length, 'no price list was stored').toBe(0);
});

flow('SALES-08', async (w) => {
  const { ems, stored, as } = w;
  const buyer = await customer(w), desk = await product(w);
  const id = await as(SM, async () => {
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 1 }]);
    await ems.expectSaved('Orders', id, { Total: 550 }); await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order' });
    await ems.set('Locked', true); await ems.save(); await ems.open('Orders', id); await ems.expectNoButtons('Cancel', 'Apply Discount');
    await ems.set('Locked', false); await ems.save(); await ems.open('Orders', id); await ems.press('Cancel'); await ems.expectSaved('Orders', id, { Status: 'Cancelled' }); await ems.expectNoButtons('Confirm', 'Cancel');
    return id;
  });
  await expect.poll(async () => (await stored.related('Orders', id, 'Deliveries', ['Status'])).map(d => d.Status), { timeout: 60_000 }).toEqual(['Cancelled']);
  await as(SM, async () => {
    await ems.open('Orders', id); await ems.press('Set to Quotation'); await ems.expectSaved('Orders', id, { Status: 'Quotation' }); await ems.expectButtons('Confirm', 'Cancel');
  });
});

flow('SALES-09', async (w) => {
  const { ems, stored, as } = w;
  const buyer = await customer(w), desk = await product(w);
  const id = await as(SM, async () => {
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 2 }]);
    await ems.expectSaved('Orders', id, { Total: 1100 }); await ems.expectNoButtons('Create Invoice');
    await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order', 'Invoice Status': 'To Invoice' });
    await ems.press('Create Invoice', { fill: { 'One Invoice For': 'Each order' } });
    await ems.expectSaved('Orders', id, { 'Invoice Status': 'Fully Invoiced' }, 120_000); await ems.expectNoButtons('Create Invoice');
    return id;
  });
  const inv = await stored.untilRelated('Orders', id, 'Invoices', 1, ['Status', 'Total', 'Type']);
  expect([inv[0].Status, inv[0].Type, +inv[0].Total.replace(/[^\d.-]/g, '')]).toEqual(['Draft', 'Customer Invoice', 1100]);
  await as(SM, async () => { await ems.open('Orders', id); await ems.press('Cancel');
    await ems.expectSaved('Orders', id, { Status: 'Cancelled' }); });
  await stored.until('Invoices', inv[0].rowId, { Status: 'Cancelled' }, 90_000);
});

flow('SALES-10', async (w) => {
  const { ems, stored, name, as, also } = w;
  const buyer = await customer(w), desk = await product(w), fee = await product(w, 'courier fee', 0, '8% S', 'Service'), method = name('van');
  const id = await as(SM, async () => {
    await also('a delivery price below 0 is refused', async () => {
      await ems.openNew('Delivery Methods'); await ems.fill({ 'Delivery Method': name('bad van'), Provider: 'Fixed Price', 'Delivery Product': fee, 'Fixed Price': -5 });
      await ems.expectRefused(/at least 0|Fixed Price/); await ems.closeErrors();
    });
    await ems.openNew('Delivery Methods'); await ems.fill({ 'Delivery Method': method, Provider: 'Fixed Price', 'Delivery Product': fee, 'Fixed Price': 25 }); await ems.submit();
    const id = await quotation(w, buyer, [{ Product: desk, Quantity: 1 }]);
    await ems.expectSaved('Orders', id, { Total: 550 });
    await ems.press('Add Shipping', { fill: { 'Shipping Method': method } });
    await ems.expectSaved('Orders', id, { Total: 577 }, 90_000);
    await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order' });
    await ems.press('Remove Shipping'); await ems.expectSaved('Orders', id, { Total: 550 }, 90_000);
    return id;
  });
  await stored.until('Orders', id, { Total: 550 });
});

/** Admin makes a quotation of one service, as what a role then looks at. */
async function ready(w: World) {
  const buyer = await customer(w), work = await product(w, 'visit', 100, '8% S', 'Service');
  const id = await quotation(w, buyer, [{ Product: work, Quantity: 1 }]);
  await w.stored.until('Orders', id, { Total: 108 });
  const number = (await w.stored.get('Orders', id, ['Number']))!.Number;
  return { buyer, work, id, number };
}

flow('SALES-11', async (w) => {
  const { ems, as } = w;
  const o = await ready(w);
  await ems.open('Orders', o.id); await ems.press('Confirm'); await ems.expectSaved('Orders', o.id, { Status: 'Sales Order' });
  await as('Accounting Administrator', async () => { await ems.open('Orders', o.id); await ems.expectCannotDelete(); });
});

const WRITING = ['Send', 'Confirm', 'Cancel', 'Mark as Sent', 'Apply Discount', 'Create Invoice', 'Add Shipping', 'Down Payment', 'Share for Signature', 'Send Pro-Forma Invoice', 'Schedule Activity', 'Launch Plan'];
async function onlyReads(w: World, id: string, buyer: string) {
  const { ems, also } = w;
  await ems.openList('Orders'); await ems.expectCannotAdd();
  await ems.open('Orders', id); await ems.expectShown({ Customer: buyer, Total: 108, Status: 'Quotation' });
  await ems.expectReadOnly('Customer', 'Expiration');
  await also('no Delete for a reader', () => ems.expectCannotDelete());
  await also('no button that changes the order or writes to the customer', () => ems.expectNoButtons(...WRITING));
}

flow('SALES-12', async (w) => {
  const o = await ready(w);
  await w.as('CEO', () => onlyReads(w, o.id, o.buyer));
});

flow('SALES-13', async (w) => {
  const o = await ready(w);
  await w.as('Inventory User', () => onlyReads(w, o.id, o.buyer));
  await w.as('POS Cashier', () => onlyReads(w, o.id, o.buyer));
  await w.as('HR Officer', async () => { await w.ems.expectNoAccess('Orders'); await w.ems.expectNotInMenu('Orders'); });
});

flow('SALES-14', async (w) => {
  const { ems, stored, name, as } = w;
  const buyer = await customer(w), work = await product(w, 'visit', 100, '8% S', 'Service'), ref = name('PO');
  const second = await as(SM, async () => {
    const make = () => quotation(w, buyer, [{ Product: work, Quantity: 1 }], { 'Customer Reference': ref });
    const first = await make(); await ems.open('Orders', first);
    const number = (await ems.value('Number'))!; expect(number).toBeTruthy();
    const second = await make();
    await expect.poll(async () => { await ems.open('Orders', second); return (await ems.value('Possible duplicates')) || ''; }, { message: 'the second quotation names the first as a possible duplicate', timeout: 90_000, intervals: [3000, 6000] }).toContain(number);
    return second;
  });
  await stored.until('Orders', second, { 'Customer Reference': ref });
});
const PAGES = ['Sales Operations', 'Sales Performance', 'Sales Manager', 'Sales Analysis'];
flow('SALES-15', async ({ ems, as }) => {
  const { screen } = await import('../../lib/data');
  await as(SM, async () => {
    await ems.openList('Orders'); await ems.expectInMenu(...PAGES);
    for (const p of PAGES) {
      let charts = 0; const seen = (r: { url(): string }) => { if (/\/report\//i.test(r.url())) charts++; };
      ems.page.on('response', seen); await ems.page.goto(`/worksheet/${screen(p).id}`, { waitUntil: 'domcontentloaded' });
      await expect.poll(() => charts, { message: `${p} asks for its charts`, timeout: 45_000 }).toBeGreaterThan(0); await ems.settled(30_000);
      expect(ems.page.url()).toContain(screen(p).id);
      await expect(ems.page.getByText(/Access denied|no permission/i)).toHaveCount(0); ems.page.off('response', seen);
      await ems.page.screenshot({ path: `test-results/sales-page-${p.replace(/ /g, '-')}.png` });
    }
  });
  await as(SP, async () => {
    await ems.openList('Orders'); await ems.expectNotInMenu(...PAGES);
    for (const p of PAGES) await ems.expectNoAccess(p);
  });
});

blocked('SALES-16');
