import { expect, flows, World } from '../../lib/test';
import { Stored } from '../../lib/admin';
import { shopOfRun, Shop, Till, freeShop, openSession, sessionsOf, pressSure } from './shop';
const { flow, blocked } = flows(__filename);
const SESSION = ['Session ID', 'Status', 'Opening Cash Counted', 'Expected Cash in Drawer', 'Closing Difference'];

/** The shop of the run, free before the test and free again after it, also when the test fails. */
async function inShop(w: World, run: (s: Shop) => Promise<void>) {
  const s = await shopOfRun(w); await freeShop(w, s);
  let failed: unknown;
  try { await run(s); } catch (e) { failed = e; }
  try { await freeShop(w, s); } catch (e: any) { console.log(`SESSION LEFT OPEN at ${s.shop}: ${e.message.split('\n')[0]}`); failed ||= e; }
  if (failed) throw failed;
}
const live = (w: World) => new Stored(w.ems.page.request, false);     // reads with the rights of the role that is on
const untilSession = (w: World, id: string, want: Record<string, any>) => live(w).until('Sessions', id, want, 90_000);
const ordersOf = (w: World, id: string) => live(w).related('Sessions', id, 'POS Orders', ['Order Reference', 'Status', 'Total']);

/** Read eight times over some fifteen seconds: the record must have this status all that time. */
async function stays(w: World, screen: string, id: string, status: string) {
  let reads = 0;
  await expect.poll(async () => (await live(w).get(screen, id, ['Status']))!.Status === status ? ++reads : (reads = 0), { message: `${screen}: stays ${status}`, intervals: [2000], timeout: 45_000 }).toBeGreaterThan(7);
}
/** One paid cash sale on the till. */
async function sell(w: World, s: Shop, times: number, given: string) {
  const till = new Till(w); await till.open(s);
  for (let i = 0; i < times; i++) await till.tap(s.goods);
  await till.payCash(s, given); await till.validate();
}
/** A new, unpaid order typed in the back office. */
async function typedOrder(w: World, s: Shop, discount = 0): Promise<string> {
  const { ems, day } = w;
  await ems.openNew('POS Orders');
  const ref = (await sessionsOf(w, s)).find(x => x.Status === 'In Progress')!['Session ID'];
  await ems.fill({ Session: ref, Company: 'NOCOLY SDN. BHD.', 'Order Date': `${day()} 10:00` });
  await ems.addRow('POS Order Lines', { Product: s.goods, 'Unit Price': 10, Quantity: 1, 'Discount (%)': discount });
  return ems.submit();
}

flow('POS-01', async w => {
  const { ems, name, as, stored } = w; const s = await shopOfRun(w);
  const method = name('tab sale'), categ = name('drinks'), shop = name('kiosk'), till = name('kiosk till');
  await as('POS Manager', async () => {
    await ems.openList('POS Configs'); await ems.expectCanAdd(); await ems.expectInMenu('POS Configs', 'POS Payment Methods', 'POS Analysis');
    await ems.create('POS Payment Methods', { 'Method Name': method, 'Payment Type': 'Customer Account', Company: 'NOCOLY SDN. BHD.' });
    await ems.create('POS Categories', { 'Category Name': categ });
    const id = await ems.create('POS Configs', { 'Point of Sale Name': shop, Company: 'NOCOLY SDN. BHD.', 'Operation Type': 'Shah Alam: Deliveries', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': s.buyer, 'Payment Methods': method });
    await ems.create('POS Terminals', { 'Terminal Name': till, 'POS Configuration': shop });
    await ems.expectSaved('POS Configs', id, { 'Point of Sale Name': shop, 'Payment Methods': new RegExp(method), 'Current Session': '' });
    await ems.expectButtons('Open Session');
  });
  expect(await stored.find('POS Terminals', till)).toHaveLength(1);
});

flow('POS-02', async w => {
  const { ems, name, as, stored, also } = w;
  const shop = name('half shop'), method = name('no journal'), categ = name('night'), combo = name('choice'), note = name('no sugar'), bare = name('no method shop');
  const s = await shopOfRun(w);
  const must = /required|fill|correct|empty/i;
  await as('POS Manager', async () => {
    await ems.openNew('POS Configs'); await ems.fill({ 'Point of Sale Name': shop }); await ems.expectRefused(must); await ems.closeErrors();
    await ems.openNew('POS Payment Methods'); await ems.fill({ 'Method Name': method, 'Payment Type': 'Cash', Company: 'NOCOLY SDN. BHD.' });
    const n = ems.writes.length; console.log(`Journal on the form before submit: "${await ems.value('Journal')}"`);
    await ems.page.getByRole('dialog').filter({ visible: true }).last().getByRole('button', { name: 'Submit', exact: true }).click();
    await expect.poll(async () => ems.writes.length > n || (await ems.complaints()).length > 0, { message: 'the form answers', timeout: 30_000 }).toBe(true); await ems.settled();
    console.log(`cash without journal: complaints ${JSON.stringify(await ems.complaints())}, writes ${ems.writes.slice(n).map(x => `${x.call} ${x.ok}`).join(', ')}`);
    await ems.closeErrors();
    await ems.openNew('POS Categories'); await ems.fill({ 'Category Name': categ, 'Availability After (Hour)': 20, 'Availability Until (Hour)': 8 }); await ems.expectRefused(/greater than Availability After/i); await ems.closeErrors();
    await ems.openNew('Product Combos'); await ems.fill({ 'Combo Choice Name': combo, 'Free Quantity': 1, 'Maximum Quantity': 0 }); await ems.expectRefused(/maximum quantity must be 1 or more|free quantity cannot be more/i); await ems.closeErrors();
    await ems.create('POS Notes', { 'Note Text': note });
    await ems.openNew('POS Notes'); await ems.fill({ 'Note Text': note }); await ems.expectRefused(/already|duplicate|unique|repeat|exist/i); await ems.closeErrors();
    await also('a shop without a payment method cannot be opened and says why', async () => {
      const id = await ems.create('POS Configs', { 'Point of Sale Name': bare, Company: 'NOCOLY SDN. BHD.', 'Operation Type': 'Shah Alam: Deliveries', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': s.buyer });
      await ems.open('POS Configs', id); await ems.press('Open Session');
      await live(w).until('POS Configs', id, { 'Last Validation Error': /payment method/i, 'Current Session': '' }, 60_000);
    });
  });
  const named = async (screen: string, field: string, word: string) => (await stored.find(screen, word, [field])).filter(r => r[field] === word);     // find() matches single words, so the name is compared
  for (const [screen, field, word] of [['POS Configs', 'Point of Sale Name', shop], ['POS Payment Methods', 'Method Name', method], ['POS Categories', 'Category Name', categ], ['Product Combos', 'Combo Choice Name', combo]]) expect(await named(screen, field, word), `${word} is not stored`).toHaveLength(0);
  expect(await named('POS Notes', 'Note Text', note), 'one note only').toHaveLength(1);
});

flow('POS-03', async w => {
  const { ems, as, also } = w;
  await inShop(w, async s => {
    await as('POS Cashier', async () => {
      const till = new Till(w); await till.open(s);
      await expect(till.f.getByTitle('Session')).toContainText('No open session');
      await ems.open('POS Configs', s.shopId); await ems.expectButtons('Open Session'); await ems.press('Open Session');
      let id = '';
      await expect.poll(async () => id = (await sessionsOf(w, s)).find(x => x.Status === 'Opening Control')?.rowId || '', { timeout: 60_000 }).not.toBe('');
      await also('no second session is offered while one waits for its opening count', async () => { await ems.open('POS Configs', s.shopId); await ems.expectNoButtons('Open Session'); });
      await ems.open('Sessions', id); await pressSure(w, 'Confirm Opening', { 'Opening Cash Counted': 100 });
      await untilSession(w, id, { Status: 'In Progress', 'Opening Cash Counted': 100, 'Expected Cash in Drawer': 100 });
      await ems.expectSaved('Sessions', id, { Status: 'In Progress', 'Opening Cash Counted': 100 }); await ems.expectNoButtons('Confirm Opening', 'Cancel Session');
      await ems.open('POS Configs', s.shopId); await ems.expectNoButtons('Open Session');
    });
  });
});

flow('POS-04', async w => {
  const { as } = w;
  await inShop(w, async s => {
    const id = await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      const till = new Till(w); await till.open(s);
      await till.tap(s.goods); await till.tap(s.goods);
      await till.expectAmount('Total', 22);
      await till.payCash(s, '50'); await till.expectAmount('Change', 28);
      await till.validate(); await till.says(/28\.00/);
      await expect.poll(async () => (await ordersOf(w, id)).map(o => `${o.Status} ${parseFloat(o.Total)}`), { timeout: 90_000 }).toEqual(['Paid 22']);
      await untilSession(w, id, { 'Expected Cash in Drawer': 122 });
    });
  });
});

flow('POS-05', async w => {
  const { ems, as } = w;
  await inShop(w, async s => {
    const id = await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      await ems.open('Sessions', id); await ems.press('Close & Reconcile', { stop: true });
      const f = ems.field('Closing Cash Counted', 'Sessions'), box = f.getByRole('textbox').or(f.getByRole('spinbutton')).first();
      console.log(`the window opens with "${await ems.value('Closing Cash Counted', 'Sessions')}" counted`);
      await box.click(); await box.press('ControlOrMeta+a'); await box.press('Delete'); await box.press('Tab');
      await ems.page.getByRole('dialog').filter({ visible: true }).last().getByRole('button', { name: 'OK', exact: true }).click();
      const sure = ems.page.getByRole('button', { name: 'Confirm', exact: true });
      await expect.poll(async () => (await sure.count()) > 0 || (await ems.complaints()).length > 0, { message: 'the window answers', timeout: 30_000 }).toBe(true);
      console.log(`no count: ${(await sure.count()) ? 'asks to confirm' : JSON.stringify(await ems.complaints())}`); if (await sure.count()) await sure.last().click(); await ems.settled();
      await stays(w, 'Sessions', id, 'In Progress');
      await ems.open('Sessions', id); await pressSure(w, 'Close & Reconcile', { 'Closing Cash Counted': 98 });
      await untilSession(w, id, { Status: 'Closed & Posted', 'Closing Difference': -2 });
      await ems.expectSaved('Sessions', id, { Status: 'Closed & Posted', 'Closing Difference': -2 }); await ems.expectNoButtons('Close & Reconcile', 'Cash In / Out');
    });
  });
});

flow('POS-06', async w => {
  const { ems, as } = w;
  await inShop(w, async s => {
    const id = await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      await ems.open('Sessions', id); await pressSure(w, 'Close & Reconcile', { 'Closing Cash Counted': 80 });
      await untilSession(w, id, { Status: 'Closing Control' });
      await ems.open('Sessions', id); await ems.expectNoButtons('Accept Difference & Close');
    });
    await as('POS Manager', async () => {
      await ems.open('Sessions', id); await ems.expectButtons('Accept Difference & Close'); await ems.press('Accept Difference & Close');
      await untilSession(w, id, { Status: 'Closed & Posted', 'Closing Difference': -20 });
    });
  });
});

flow('POS-07', async w => {
  const { ems, as, name } = w;
  await inShop(w, async s => {
    const id = await openSession(w, s, 100);
    await as('POS Manager', async () => {
      const move = async (type: string, amount: number, why: string) => { await ems.open('Sessions', id); await ems.press('Cash In / Out', { fill: { Type: type, Amount: amount, Reason: why }, of: 'Cash Moves' }); };
      await move('Cash In', 30, name('change from bank')); await untilSession(w, id, { 'Expected Cash in Drawer': 130 });
      await move('Cash Out', 10, name('milk')); await untilSession(w, id, { 'Expected Cash in Drawer': 120 });
      for (const bad of [0, -5]) {
        await ems.open('Sessions', id); await ems.press('Cash In / Out', { stop: true, fill: { Type: 'Cash In', Amount: bad, Reason: name('bad amount') }, of: 'Cash Moves' });
        await ems.expectRefused(/above 0|required|correct|minimum|at least/i); await ems.closeErrors();
      }
      await untilSession(w, id, { 'Expected Cash in Drawer': 120 });
    });
    await as('POS Cashier', async () => { await ems.open('Sessions', id); await ems.expectButtons('Close & Reconcile'); await ems.expectNoButtons('Cash In / Out'); });
  });
});

flow('POS-08', async w => {
  const { ems, as, also } = w;
  await inShop(w, async s => {
    const id = await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      await sell(w, s, 1, '20');
      await expect.poll(async () => (await ordersOf(w, id)).map(o => o.Status), { timeout: 90_000 }).toEqual(['Paid']);
      const sale = (await ordersOf(w, id))[0];
      await ems.open('POS Orders', sale.rowId); await ems.expectButtons('Refund'); await ems.press('Refund');
      await expect.poll(async () => (await ordersOf(w, id)).map(o => parseFloat(o.Total)).sort((a, b) => a - b), { message: 'a refund order of -11.00 in the session', timeout: 90_000 }).toEqual([-11, 11]);
      await also('Refund is no longer offered on a sale that is fully refunded', async () => { await expect(async () => { await ems.open('POS Orders', sale.rowId); await ems.expectNoButtons('Refund'); }).toPass({ timeout: 45_000 }); });
      await ems.open('POS Orders', sale.rowId);
      if ((await ems.buttons()).includes('Refund')) {
        await ems.press('Refund');                                   // a second refund must not come of it
        let reads = 0;
        await expect.poll(async () => { const o = await ordersOf(w, id); console.log('orders', o.map(x => `${x.Status} ${x.Total}`).join(' / ')); return ++reads >= 10 || o.length > 2 ? o.length : 0; }, { intervals: [3000], timeout: 60_000 }).toBe(2);
      }
    });
  });
});

flow('POS-09', async w => {
  const { ems, as } = w;
  await inShop(w, async s => {
    const id = await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      const order = await typedOrder(w, s);
      await live(w).until('POS Orders', order, { Status: 'New', Total: 11 });
      await ems.open('Sessions', id); await ems.expectNoButtons('Cancel Session');
      await pressSure(w, 'Close & Reconcile', { 'Closing Cash Counted': 100 });
      await ems.settled();
      await stays(w, 'Sessions', id, 'In Progress');
      await ems.open('POS Orders', order); await ems.press('Cancel Order'); await live(w).until('POS Orders', order, { Status: 'Cancelled' });
      await ems.open('Sessions', id); await pressSure(w, 'Close & Reconcile', { 'Closing Cash Counted': 100 });
      await untilSession(w, id, { Status: 'Closed & Posted', 'Closing Difference': 0 });
    });
  });
});

flow('POS-10', async w => {
  const { ems, as, also } = w;
  await inShop(w, async s => {
    await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      const free = await typedOrder(w, s, 100);
      await live(w).until('POS Orders', free, { Total: 0 });
      const unpaid = await typedOrder(w, s);
      await live(w).until('POS Orders', unpaid, { Total: 11 });
      const ref = (await live(w).get('POS Orders', unpaid, ['Order Reference']))!['Order Reference'];
      await ems.openNew('POS Order Lines'); await ems.fill({ Order: ref, Product: s.goods, 'Unit Price': 10, Quantity: 1 });
      await also('a discount of 150 percent is refused', async () => { await ems.fill({ 'Discount (%)': 150 }).catch(() => {}); const shown = parseFloat((await ems.value('Discount (%)')) || '0'); if (shown > 100) await ems.expectRefused(/100|range|maximum|between/i); });
      // the wrong way first: Validate Order while nothing is paid (it shows in the view Cashier Orders; Register Payment there and in Orders List)
      await ems.open('POS Orders', unpaid); await ems.expectButtons('Register Payment', 'Validate Order', 'Cancel Order');
      await ems.press('Validate Order', { stop: true });
      await ems.page.getByRole('dialog').filter({ visible: true }).last().getByRole('button', { name: /^(OK|Submit|Confirm|Validate Order|Validate)$/ }).last().click();
      await ems.settled(); const said = new Set<string>();
      await also('Validate Order on an unpaid order says that it is not fully paid', () => expect.poll(async () => { (await ems.complaints()).forEach(c => said.add(c)); return [...said].join(' | '); }, { timeout: 15_000 }).toMatch(/not fully paid/i));
      await stays(w, 'POS Orders', unpaid, 'New');
      // the right way: pay it in full, then it is (or can be validated to) Paid
      await ems.open('POS Orders', unpaid); await ems.press('Register Payment', { fill: { 'Payment Method': s.cash, Amount: 11 }, of: 'POS Payments' });
      await live(w).until('POS Orders', unpaid, { 'Amount Paid': 11 });
      const byItself = await expect.poll(async () => (await live(w).get('POS Orders', unpaid, ['Status']))!.Status, { timeout: 45_000 }).toBe('Paid').then(() => true, () => false);
      console.log(byItself ? 'the paid order became Paid by itself' : 'the order stays New after full payment: Validate Order is pressed');
      if (!byItself) { await ems.open('POS Orders', unpaid); await ems.press('Validate Order'); }
      await live(w).until('POS Orders', unpaid, { Status: 'Paid', 'Amount Paid': 11 });
      await ems.open('POS Orders', unpaid); await ems.expectNoButtons('Register Payment', 'Validate Order', 'Cancel Order');
    });
  });
});

flow('POS-11', async w => {
  const { as } = w;
  await inShop(w, async s => {
    await openSession(w, s, 100);
    await as('POS Cashier', async () => {
      const till = new Till(w); await till.open(s); await till.press('Clear').catch(() => {});
      await till.tap(s.goods); await till.expectAmount('Total', 11);
      await till.press(/% Disc$/); await till.says(/Only a POS manager can change prices or discounts/); await till.keys('5'); await till.expectAmount('Total', 11);
      await till.press(/Price$/); await till.keys('1'); await till.expectAmount('Total', 11);
    });
    await as('POS Manager', async () => {
      const till = new Till(w); await till.open(s); if (await till.button('Clear').isEnabled()) await till.press('Clear');
      await till.tap(s.goods); await till.press('Qty'); await till.keys('0'); await till.expectAmount('Total', 0);
      await till.press('Qty'); await till.keys('2'); await till.expectAmount('Total', 22);
      await till.press(/% Disc$/); await till.keys('150'); await till.says(/100% off/); await till.expectAmount('Total', 0);
      await till.press('Clear');
    });
  });
});

flow('POS-12', async w => {
  const { ems, as, also } = w; const s = await shopOfRun(w);
  await as('POS Cashier', async () => {
    for (const screen of ['POS Configs', 'POS Payment Methods', 'POS Categories', 'Products', 'POS Presets', 'Coins & Bills']) { await ems.openList(screen); await ems.expectCannotAdd(); }
    await ems.open('POS Configs', s.shopId); await ems.expectCannotDelete(); await ems.expectReadOnly('Point of Sale Name');
    await ems.open('POS Terminals', s.tillId, 'Register');
    // the menu of a till record: the shared expectCannotDelete read no names here, so the words of the open menu are read
    await (ems as any).recordMenu(); await expect(ems.page.getByText(/^(Copy ID|Share|View in full page)$/).first()).toBeVisible(); await expect(ems.page.getByText(/^Delete/)).toHaveCount(0); await ems.closeMenu();
    await also('the sales analysis page is not in the cashier menu', () => ems.expectNotInMenu('POS Analysis', 'Sales Details'));
  });
});

flow('POS-13', async w => {
  const { ems, as } = w; const s = await shopOfRun(w);
  await as('CEO', async () => {
    for (const screen of ['POS Configs', 'POS Orders', 'Sessions', 'E-Invoice Requests', 'POS Payments']) { await ems.openList(screen); await ems.expectCannotAdd(); }
    await ems.openList('POS Configs'); await ems.expectListed(s.shop);
    await ems.open('POS Configs', s.shopId); await ems.expectShown({ 'Point of Sale Name': s.shop }); await ems.expectNoButtons('Open Session', 'Consolidate Orders'); await ems.expectCannotDelete(); await ems.expectReadOnly('Point of Sale Name');
  });
});

flow('POS-14', async w => {
  const { ems, as } = w;
  await as('HR Officer', async () => {
    await ems.openList('Contacts'); await ems.expectNotInMenu('Sessions', 'POS Orders', 'POS Configs', 'POS Terminals', 'POS Analysis');
    for (const screen of ['Sessions', 'POS Orders', 'POS Configs']) await ems.expectNoAccess(screen);
  });
});

flow('POS-15', async w => {
  const { ems, as, stored } = w;
  await inShop(w, async s => {
    await openSession(w, s, 100);
    const method = (await stored.find('POS Payment Methods', s.cash))[0].rowId;
    await as('POS Manager', async () => {
      await ems.open('POS Configs', s.shopId); await ems.expectReadOnly('Payment Methods', 'Company', 'Sales Journal', 'Operation Type', 'Total Rounding'); await ems.expectNoButtons('Open Session');
      await ems.open('POS Payment Methods', method); await ems.expectReadOnly('Method Name', 'Payment Type');
    });
  });
});

blocked('POS-16');
