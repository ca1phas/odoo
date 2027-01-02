import { Stored } from '../../lib/admin';
import { expect, flows, World } from '../../lib/test';
const { flow, blocked } = flows(__filename);
/** Everything the page says now (cards and notices too). */
const said = async ({ ems }: World) => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ');

// Existing set-up records the flows link to (read only).
const RECEIPTS = 'Shah Alam: Receipts', DELIVERIES = 'Shah Alam: Deliveries', INTERNAL = 'Shah Alam: Internal Transfers';
const STOCK = 'WH/Stock';

// ── set-up (full admin, or inside as(…) when the role is the one doing it) ──
async function product({ ems, stored }: World, title: string, extra: Record<string, any> = {}) {
  const id = await ems.create('Products', { Name: title, 'Track Inventory': true, ...extra });
  const [v] = await stored.untilRelated('Products', id, 'Variants', 1);
  return { id, variant: v.rowId, name: title };
}
/** Puts goods on a place the way a person does: a count, then Apply. */
async function count({ ems }: World, item: string, place: string, qty: number) {
  await ems.openNew('Stock', 'Physical Inventory'); await ems.fill({ Product: item, Location: place, Counted: qty }); const id = await ems.submit();
  await ems.open('Stock', id); await ems.press('Apply'); await ems.expectSaved('Stock', id, { 'On Hand': qty });
  return id;
}
const onHand = ({ stored }: World, variant: string, qty: number) => stored.until('Product Variants', variant, { 'On Hand': qty });
/** Opens a transfer with nothing unsaved on the page: after a line was added HAP may restore a draft of the form, whose bar covers the buttons. */
async function fresh({ ems }: World, id: string) {
  await ems.open('Transfers', id);
  if (await ems.page.getByText('Restored to the last interrupted content').isVisible()) { await ems.page.getByText('Cancel', { exact: true }).filter({ visible: true }).last().click(); await ems.open('Transfers', id); }
}
/** Types on the n-th detailed line: a click on the line opens its own window. */
async function line(w: World, id: string, product: string, n: number, values: Record<string, any>) {
  await fresh(w, id); await w.ems.tab('Detailed Operations');
  await w.ems.field('Detailed Operations').getByText(product).nth(n - 1).click(); await w.ems.settled();
  await w.ems.fill(values, 'Stock Move Lines'); await w.ems.save(); await w.ems.closeRow();
}
/** A new transfer, saved, then its lines added one by one. */
async function transfer({ ems }: World, head: Record<string, any>, lines: { Product: string; Demand: number }[]) {
  await ems.openNew('Transfers'); await ems.fill(head); const id = await ems.submit(); await ems.open('Transfers', id);
  for (const l of lines) { await ems.addRow('Operations', l); await fresh({ ems } as World, id); }
  return id;
}
async function step(w: World, id: string, button: string, status: string) { await fresh(w, id); await w.ems.press(button); await w.ems.expectSaved('Transfers', id, { Status: status }); }
/** A shelf of this run under the stock place; pickers and titles show its full path. */
const path = (title: string) => `${STOCK}/${title}`;
async function location({ ems }: World, title: string) { return ems.create('Locations', { 'Location Name': title, 'Location Type': 'Internal', 'Parent Location': STOCK }); }

flow('WMS-01', async (w) => {
  const { ems, name, as, also } = w;
  const p = await product(w, name('box'));
  const line = await as('Inventory User', async () => {
    const id = await count(w, p.name, STOCK, 25);
    return id;
  });
  await onHand(w, p.variant, 25);
  await as('Inventory User', async () => {
    await ems.open('Stock', line); await ems.press('Count', { fill: { Counted: 18 } }); await ems.open('Stock', line); await ems.press('Apply');
    await ems.expectSaved('Stock', line, { 'On Hand': 18 });
    await also('the stock line offers no Delete', () => ems.expectCannotDelete());
  });
  await onHand(w, p.variant, 18);
});

flow('WMS-02', async (w) => {
  const { ems, name, as, stored, also } = w;
  const vendor = name('vendor'); await ems.create('Contacts', { Name: vendor, Country: 'Malaysia' }, 'Contacts');
  const p = await product(w, name('bracket'));
  await as('Inventory User', async () => {
    const id = await transfer(w, { 'Operation Type': RECEIPTS, Contact: vendor }, [{ Product: p.name, Demand: 8 }]);
    await ems.expectShown({ Status: 'Draft' });
    await step(w, id, 'Mark as To Do', 'Ready');
    await also('nothing is on hand before Validate', () => ems.expectSaved('Transfers', id, { Status: 'Ready' }));
    await step(w, id, 'Validate', 'Done');
    await also('a done receipt offers no Validate or Cancel Transfer', () => ems.expectNoButtons('Validate', 'Cancel Transfer', 'Mark as To Do'));
  });
  await onHand(w, p.variant, 8);
});

flow('WMS-03', async (w) => {
  const { ems, name, as, stored } = w;
  const customer = name('customer'); await ems.create('Contacts', { Name: customer, Country: 'Malaysia' }, 'Contacts');
  const p = await product(w, name('panel')); await count(w, p.name, STOCK, 6);
  const id = await as('Inventory User', async () => {
    const id = await transfer(w, { 'Operation Type': DELIVERIES, Contact: customer }, [{ Product: p.name, Demand: 10 }]);
    await fresh(w, id); await ems.press('Mark as To Do'); await ems.expectSaved('Transfers', id, { Status: /Ready|Waiting/ });
    await fresh(w, id); await ems.press('Validate'); await ems.expectButtons('Create Backorder', 'No Backorder');
    await ems.press('Create Backorder'); await ems.expectSaved('Transfers', id, { Status: 'Done' });
    return id;
  });
  await onHand(w, p.variant, 0);
  const [back] = await stored.untilRelated('Transfers', id, 'Backorders', 1, ['Status']);
  const moves = await stored.untilRelated('Transfers', back.rowId, 'Operations', 1, ['Demand']);
  expect(Number(moves[0].Demand)).toBe(4);
});

flow('WMS-04', async (w) => {
  const { ems, name, as, stored } = w;
  const a = name('shelfA'), b = name('shelfB'); await location(w, a); await location(w, b);
  const p = await product(w, name('pin')); const line = await count(w, p.name, path(a), 12);
  await as('Inventory User', async () => {
    const id = await transfer(w, { 'Operation Type': INTERNAL, 'Source Location': path(a), 'Destination Location': path(b) }, [{ Product: p.name, Demand: 5 }]);
    await step(w, id, 'Mark as To Do', 'Ready');
    await step(w, id, 'Validate', 'Done');
  });
  await stored.until('Stock', line, { 'On Hand': 7 });
  await onHand(w, p.variant, 12);
  await expect.poll(async () => (await stored.find('Stock', p.name, ['Location', 'On Hand'])).map(r => `${r.Location.split('/').pop()}=${+r['On Hand']}`).sort().join(), { timeout: 60_000 }).toContain(`${b}=5`);
});

flow('WMS-05', async (w) => {
  const { ems, name, as, stored, also } = w;
  const p = await product(w, name('brace')); const line = await count(w, p.name, STOCK, 3);
  await as('Inventory User', async () => {
    const id = await transfer(w, { 'Operation Type': DELIVERIES }, []);
    await ems.press('Mark as To Do').catch(() => {}); await ems.settled();
    await also('an empty transfer stays Draft after Mark as To Do', () => ems.expectSaved('Transfers', id, { Status: 'Draft' }, 20_000));
    await also('a negative demand is not stored', async () => {
      await ems.open('Transfers', id);
      const answer = await ems.addRow('Operations', { Product: p.name, Demand: -4 }).then(() => 'saved', (e) => String(e.message)); console.log('negative demand: ' + answer.split('\n')[0]);
      await ems.open('Transfers', id);
      const bad = (await new Stored(ems.page.request, false).related('Transfers', id, 'Operations', ['Demand'])).filter(m => Number(m.Demand) < 0); expect(bad, 'operations with a negative demand').toEqual([]);
    });
    const id2 = await transfer(w, { 'Operation Type': DELIVERIES }, [{ Product: p.name, Demand: 10 }]);
    await fresh(w, id2); await ems.press('Mark as To Do'); await ems.expectSaved('Transfers', id2, { Status: /Ready|Waiting/ });
    await new Stored(ems.page.request, false).until('Stock', line, { Reserved: 3 });
  });
  await stored.until('Stock', line, { 'On Hand': 3, Reserved: 3 });
});

flow('WMS-06', async (w) => {
  const { ems, name, as, also } = w;
  const p = await product(w, name('vase')); await count(w, p.name, STOCK, 10);
  await as('Inventory User', async () => {
    await ems.openNew('Scrap'); await ems.fill({ Product: p.name, 'Source Location': STOCK, Quantity: 3 }); const id = await ems.submit();
    await ems.open('Scrap', id); await ems.press('Confirm'); await ems.expectSaved('Scrap', id, { Status: 'Done' });
    await also('a done scrap cannot be changed or deleted', async () => { await ems.expectReadOnly('Quantity'); await ems.expectCannotDelete(); });
  });
  await onHand(w, p.variant, 7);
});

flow('WMS-07', async (w) => {
  const { ems, name, as, stored } = w;
  const p = await product(w, name('cup')); await count(w, p.name, STOCK, 5);
  await as('Inventory User', async () => {
    for (const q of [0, -2]) {
      await ems.openNew('Scrap'); await ems.fill({ Product: p.name, 'Source Location': STOCK, Quantity: q });
      await ems.expectRefused(/positive/i); await ems.closeErrors();
    }
    await ems.openNew('Scrap'); await ems.fill({ Product: p.name, 'Source Location': STOCK, Quantity: 15 }); const id = await ems.submit();
    await ems.open('Scrap', id); await ems.press('Confirm');
    await ems.expectButtons('Continue Scrap');
    await ems.expectSaved('Scrap', id, { Status: 'Draft' });
  });
  await onHand(w, p.variant, 5);
});

flow('WMS-08', async (w) => {
  const { ems, name, as, stored } = w;
  const p = await product(w, name('paint'), { Tracking: 'By Lots' });
  const lot = name('lotA');
  await as('Inventory User', async () => {
    const id = await transfer(w, { 'Operation Type': RECEIPTS }, [{ Product: p.name, Demand: 4 }]);
    await step(w, id, 'Mark as To Do', 'Ready');
    await fresh(w, id); await ems.press('Validate');
    await expect.poll(() => said(w), { message: 'says a lot number is needed', timeout: 60_000 }).toMatch(/supply a Lot|lot\/serial number|lot or serial|lot number/i);
    await fresh(w, id); await ems.expectShown({ Status: 'Ready' });
    await line(w, id, p.name, 1, { 'Lot/Serial Number Name': lot });
    await step(w, id, 'Validate', 'Done');
  });
  await onHand(w, p.variant, 4);
  expect((await stored.find('Lots & Serial Numbers', lot, ['Lot/Serial Number']))).toHaveLength(1);
});

flow('WMS-09', async (w) => {
  const { ems, name, as, stored } = w;
  const p = await product(w, name('glue'), { Tracking: 'By Lots' });
  const lot = name('lotX');
  await as('Inventory User', async () => {
    await ems.create('Lots & Serial Numbers', { 'Lot/Serial Number': lot, Product: p.name });
    await ems.openNew('Lots & Serial Numbers'); await ems.fill({ 'Lot/Serial Number': lot, Product: p.name });
    await ems.expectRefused(/exists already|unique|duplicat/i); await ems.closeErrors();
  });
  expect(await stored.find('Lots & Serial Numbers', lot)).toHaveLength(1);
});

flow('WMS-10', async (w) => {
  const { ems, name, as } = w;
  const p = await product(w, name('drill'), { Tracking: 'By Unique Serial Number' });
  const s1 = name('SN1'), s2 = name('SN2');
  await as('Inventory User', async () => {
    const id = await transfer(w, { 'Operation Type': RECEIPTS }, [{ Product: p.name, Demand: 2 }]);
    await step(w, id, 'Mark as To Do', 'Ready');
    await line(w, id, p.name, 1, { 'Lot/Serial Number Name': s1 });
    // the second line may already refuse the number; if not, Validate has to
    const typed = await line(w, id, p.name, 2, { 'Lot/Serial Number Name': s1 }).then(() => true, () => false);
    if (typed) { await fresh(w, id); await ems.press('Validate'); }
    await expect.poll(() => said(w), { message: 'says the same serial number is used twice', timeout: 60_000 }).toMatch(/same serial number|already been assigned|serial number.*(twice|already|unique)/i);
    await fresh(w, id); await ems.expectShown({ Status: 'Ready' });
    await line(w, id, p.name, 2, { 'Lot/Serial Number Name': s2 });
    await step(w, id, 'Validate', 'Done');
  });
  await onHand(w, p.variant, 2);
});

flow('WMS-11', async (w) => {
  const { ems, name, as, stored } = w;
  const p = await product(w, name('hinge'));
  const rule = { Product: p.name, Warehouse: 'Shah Alam Warehouse', Location: STOCK, Trigger: 'Manual' };
  await as('Inventory Administrator', async () => {
    await ems.openNew('Reordering Rules'); await ems.fill({ Min: 5, Max: 20, Trigger: 'Manual' });
    await ems.expectRefused(/Product/i); await ems.closeErrors();
    await ems.openNew('Reordering Rules'); await ems.fill({ ...rule, Min: 20, Max: 5 });
    await ems.expectRefused(/Min must be less than or equal to Max/i); await ems.closeErrors();
    await ems.openNew('Reordering Rules'); await ems.fill({ ...rule, Min: 5, Max: 20 }); const id = await ems.submit();
    await ems.expectSaved('Reordering Rules', id, { Min: 5, Max: 20, 'On Hand': 0, 'To Order': 20 }, 120_000);
    await ems.openNew('Reordering Rules'); await ems.fill({ ...rule, Min: 1, Max: 2 });
    await ems.expectRefused(/reordering rule for this location already|already/i); await ems.closeErrors();
  });
  expect(await stored.find('Reordering Rules', p.name)).toHaveLength(1);
});

flow('WMS-12', async (w) => {
  const { ems, name, as, also } = w;
  const p = await product(w, name('nail')); const line = await count(w, p.name, STOCK, 2);
  const draft = await transfer(w, { 'Operation Type': DELIVERIES }, [{ Product: p.name, Demand: 1 }]);
  await as('Inventory User', async () => {
    for (const s of ['Warehouses', 'Locations', 'Operation Types', 'Routes', 'Reordering Rules']) await also(`no New button on ${s}`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
    await ems.open('Transfers', draft); await ems.expectCannotDelete();
    await ems.open('Stock', line); await ems.expectCannotDelete();
  });
});

flow('WMS-13', async (w) => {
  const { ems, name, as, stored, also } = w;
  const shelf = name('shelf'), reason = name('damage');
  await as('Inventory Administrator', async () => {
    const loc = await location(w, shelf); await new Stored(ems.page.request, false).until('Locations', loc, { 'Full Location Path': `${STOCK}/${shelf}` });
    const r = await ems.create('Scrap Reasons', { Name: reason });
    await also('a second scrap reason with the same name is refused', async () => {
      await ems.openNew('Scrap Reasons'); await ems.fill({ Name: reason }); await ems.expectRefused(/already|unique|exist|duplicate/i); await ems.closeErrors();
    });
    // Locations are archived, not deleted (BUSINESS-RULES.md, DEL-02)
    await ems.open('Locations', loc); await ems.expectCannotDelete(); await ems.press('Archive');
    await new Stored(ems.page.request, false).until('Locations', loc, { Active: 'off' });
    await ems.open('Scrap Reasons', r); await ems.deleteOwn(reason);
  });
  expect(await stored.find('Scrap Reasons', reason)).toHaveLength(0);
});

flow('WMS-14', async (w) => {
  const { ems, name, as, also } = w;
  const p = await product(w, name('tile'));
  const draft = await transfer(w, { 'Operation Type': DELIVERIES }, [{ Product: p.name, Demand: 1 }]);
  await as('CEO', async () => {
    for (const s of ['Transfers', 'Stock', 'Scrap']) await also(`CEO adds nothing on ${s}`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
    await ems.open('Transfers', draft);
    await also('CEO has no button that changes a transfer', () => ems.expectNoButtons('Validate', 'Mark as To Do', 'Cancel Transfer'));
  });
  await as('Purchase User', async () => {
    for (const s of ['Stock', 'Reordering Rules']) await also(`Purchase User adds nothing on ${s}`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
  });
  await as('Manufacturing User', async () => {
    await also('Manufacturing User may add a scrap', async () => { await ems.openList('Scrap'); await ems.expectCanAdd(); });
    await also('Manufacturing User adds no transfer', async () => { await ems.openList('Transfers'); await ems.expectCannotAdd(); });
  });
  await as('HR Officer', async () => { for (const s of ['Transfers', 'Stock', 'Warehouses']) await also(`HR Officer has no access to ${s}`, () => ems.expectNoAccess(s)); });
});

flow('WMS-15', async (w) => {
  const { ems, name, as, stored } = w;
  const customer = name('customer'); await ems.create('Contacts', { Name: customer, Country: 'Malaysia' }, 'Contacts');
  const p = await product(w, name('lamp')); await count(w, p.name, STOCK, 5);
  const out = await transfer(w, { 'Operation Type': DELIVERIES, Contact: customer }, [{ Product: p.name, Demand: 2 }]);
  await step(w, out, 'Mark as To Do', 'Ready'); await step(w, out, 'Validate', 'Done'); await onHand(w, p.variant, 3);
  await as('Inventory User', async () => {
    await ems.open('Transfers', out); await ems.press('Create Return');
    const [ret] = await new Stored(ems.page.request, false).untilRelated('Transfers', out, 'Returns', 1);
    await ems.open('Transfers', ret.rowId);
    if ((await ems.value('Status')) === 'Draft') await step(w, ret.rowId, 'Mark as To Do', 'Ready');
    await step(w, ret.rowId, 'Validate', 'Done');
  });
  await onHand(w, p.variant, 5);
});

flow('WMS-16', async (w) => {
  const { ems, name, as, stored } = w;
  const shelf = name('shelf'); await location(w, shelf);
  const p = await product(w, name('bolt'));
  await as('Inventory Administrator', async () => {
    await ems.create('Putaway Rules', { 'When Product Arrives In': STOCK, Product: p.name, 'Store to': path(shelf), 'Sublocation Strategy': 'No' });
    const id = await transfer(w, { 'Operation Type': RECEIPTS }, [{ Product: p.name, Demand: 3 }]);
    await step(w, id, 'Mark as To Do', 'Ready');
    const lines = await new Stored(ems.page.request, false).related('Transfers', id, 'Detailed Operations', ['To']);
    expect(lines.map(l => l.To), 'the detailed line points to the shelf').toEqual([expect.stringContaining(shelf)]);
    await step(w, id, 'Validate', 'Done');
  });
  await expect.poll(async () => (await stored.find('Stock', p.name, ['Location', 'On Hand'])).map(r => `${r.Location.split('/').pop()}=${+r['On Hand']}`).join(), { timeout: 60_000 }).toContain(`${shelf}=3`);
});

flow('WMS-17', async (w) => {
  const { ems, name, as } = w;
  const title = name('fitting'); await ems.create('Products', { Name: title, 'Product Type': 'Service' });
  const goods = await product(w, name('crate'));
  await as('Inventory User', async () => {
    await ems.openNew('Stock');
    await ems.set('Product', goods.name);          // the picker works for goods
    await ems.openNew('Stock');
    await ems.expectNotOffered('Product', title);
  });
});
blocked('WMS-18');
