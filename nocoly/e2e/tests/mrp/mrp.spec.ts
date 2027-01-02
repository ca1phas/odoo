import { expect, flows, World } from '../../lib/test';
import { bill, expectStock, order, product, putInStock, stock, workCenter } from './setup';
const { flow } = flows(__filename);
const MA = 'Manufacturing Administrator', MU = 'Manufacturing User';
const MO = 'Manufacturing Orders', BOM = 'Bills of Materials', WO = 'Work Orders', UB = 'Unbuild Orders', WC = 'Work Centers';

/** Own part and product, a bill of 2 parts for 1, and so many parts in stock. */
async function recipe(w: World, parts: number, withOp = false) {
  const part = await product(w, 'plank'), made = await product(w, 'table', 0);
  let center: { id: string; title: string } | undefined; if (withOp) center = await workCenter(w);
  await bill(w, made, [[part, 2]], center && { name: w.name('assemble'), center: center.title });
  if (parts) await putInStock(w, part, parts);
  return { part, made, center: center! };
}
/** HAP's search also matches single words, so records of other flows come along: keep those of this product. */
const ofProduct = async (w: World, screen: string, made: string, fields: string[] = []) => (await w.stored.find(screen, made, ['Product', ...fields])).filter(r => r.Product === made);
/** Confirmed and reserved. The readiness can go back and forth for some seconds while the automations run. */
const ready = (w: World, id: string) => expect(async () => { await w.ems.open(MO, id); await w.ems.expectShown({ State: 'Confirmed', 'MO Readiness': 'Ready' }); }).toPass({ timeout: 120_000 });
const components = (w: World, id: string, n = 1) => w.stored.untilRelated(MO, id, 'Components', n, ['Product', 'To Consume']);

flow('MRP-01', async (w) => {
  const { ems, stored, name, as } = w; const a = await product(w, 'leg'), b = await product(w, 'top'), made = await product(w, 'desk', 0), center = name('saw'), op = name('cut');
  await as(MA, async () => {
    await ems.openList(WC); await ems.expectCanAdd();
    const c = await ems.create(WC, { 'Work Center': center, 'Cost per hour': 60 }); await ems.expectSaved(WC, c, { 'Work Center': center, 'Cost per hour': 60 });
    await ems.openNew(BOM); await ems.fill({ Product: made }); await ems.addRow('Components', { Component: a, Quantity: 4 }); await ems.addRow('Components', { Component: b, Quantity: 1 });
    await ems.addRow('Operations', { Operation: op, 'Work Center': center, 'Manual Duration': 12 }); const id = await ems.submit();
    await ems.expectSaved(BOM, id, { Product: made, Quantity: 1, Unit: 'Units', 'BoM Type': 'Manufacture this product' });
  });
  const bills = await ofProduct(w, BOM, made); expect(bills).toHaveLength(1);
  const lines = await stored.untilRelated(BOM, bills[0].rowId, 'Components', 2, ['Component', 'Quantity', 'Unit']);
  expect(lines.map(l => `${l.Component}|${parseFloat(l.Quantity)}|${l.Unit}`).sort()).toEqual([`${a}|4|Units`, `${b}|1|Units`].sort());
  expect((await stored.untilRelated(BOM, bills[0].rowId, 'Operations', 1, ['Operation', 'Work Center']))[0]).toMatchObject({ Operation: op, 'Work Center': center });
});

flow('MRP-02', async (w) => {
  const { ems, stored, as } = w; const part = await product(w, 'plank'), made = await product(w, 'table', 0);
  await as(MA, async () => {
    for (const q of [0, -1]) { await ems.openNew(BOM); await ems.fill({ Product: made, Quantity: q }); console.log('REFUSED', await ems.expectRefused(/quantity to produce must be positive|fill in|correct/i)); }
    await ems.openNew(BOM); console.log('REFUSED', await ems.expectRefused(/Product/));
    await ems.openNew(BOM); await ems.fill({ Product: made });
    await expect(ems.addRow('Components', { Component: part, Quantity: -1 }), 'a component with quantity -1').rejects.toThrow(/greater or equal to 0/i);
    await ems.openNew(BOM); await ems.fill({ Product: made });
    await expect(ems.addRow('Components', { Component: made, Quantity: 1 }), 'the product as its own component').rejects.toThrow(/resultCode\\?":32|cannot be the product of its own bill/i);
    expect((await ems.complaints()).join(' '), 'the reason is shown').toMatch(/cannot be the product of its own bill/i);
  });
  expect(await ofProduct(w, BOM, made)).toHaveLength(0);
});

flow('MRP-03', async (w) => {
  const { ems, stored, name, as } = w; const wrong = name('wrong'), old = name('old press'); let id = '';
  await as(MA, async () => {
    await ems.openNew(WC); console.log('REFUSED', await ems.expectRefused(/Work Center/));
    for (const [field, v, why] of [['Time Efficiency', 0, /strictly positive/i], ['Cost per hour', -1, /fill in|correct|not|less|0/i], ['OEE Target', 120, /fill in|correct|100/i]] as const) {
      await ems.openNew(WC); await ems.fill({ 'Work Center': wrong, [field]: v }); console.log('REFUSED', field, await ems.expectRefused(why));
    }
    id = await ems.create(WC, { 'Work Center': old }); await ems.open(WC, id); await ems.set('Active', false); await ems.save();
    await ems.expectSaved(WC, id, { 'Work Center': old }); await ems.expectCannotDelete();
    await ems.openList(WC, 'Archived'); await ems.expectListed(old); await ems.openList(WC, 'Work Centers'); await ems.expectNotListed(old);
  });
  expect((await stored.find(WC, wrong, ['Work Center'])).filter(r => r['Work Center'] === wrong)).toHaveLength(0);
});

flow('MRP-04', async (w, info) => {
  info.setTimeout(600_000);
  const { ems, stored, as } = w; const { part, made } = await recipe(w, 10); let id = '';
  await as(MU, async () => {
    id = await order(w, made, 2);
    await ems.open(MO, id); await ems.expectShown({ State: 'Draft', Unit: 'Units' });
    await expect(async () => { await ems.open(MO, id); await ems.expectButtons('Confirm'); }).toPass({ timeout: 45_000 });
    await ems.press('Confirm'); await ready(w, id); await ems.expectNoButtons('Confirm');
  });
  const c = await components(w, id); expect(parseFloat(c[0]['To Consume'])).toBe(4); await expectStock(w, part, { onHand: 10, reserved: 4 });
  await as(MU, async () => { await ems.open(MO, id); await ems.press('Produce All'); await ems.expectSaved(MO, id, { State: 'Done', 'Quantity Producing': 2 }, 120_000); await ems.expectNoButtons('Confirm', 'Produce All', 'Cancel'); await ems.expectCannotDelete(); await ems.expectReadOnly('Product', 'Quantity To Produce', 'Unit'); });
  await expectStock(w, part, { onHand: 6, reserved: 0 }); await expectStock(w, made, { onHand: 2 });
});

flow('MRP-05', async (w) => {
  const { ems, stored, as } = w; const { made } = await recipe(w, 0);
  await as(MU, async () => {
    await ems.openNew(MO); console.log('REFUSED', await ems.expectRefused(/Product/));
    for (const q of [0, -3]) { await ems.openNew(MO); await ems.fill({ Product: made, 'Quantity To Produce': q }); console.log('REFUSED', q, await ems.expectRefused(/quantity to produce must be positive/i)); }
  });
  expect(await ofProduct(w, MO, made)).toHaveLength(0);
});

flow('MRP-06', async (w) => {
  const { ems, as } = w; const { part, made } = await recipe(w, 3); let id = '';
  await as(MU, async () => { id = await order(w, made, 5); });
  await components(w, id);
  await as(MU, async () => { await ems.open(MO, id); await ems.press('Confirm'); await ems.expectSaved(MO, id, { State: 'Confirmed', 'MO Readiness': 'Waiting' }, 90_000); await ems.press('Produce All'); await ems.page.waitForResponse(r => /GetRowDetail/.test(r.url()), { timeout: 5_000 }).catch(() => {}); });
  // a refused run must leave everything as it was, also after the automation had its time
  await expect(w.stored.until(MO, id, { State: 'Done' }, 40_000), 'the order must not be finished').rejects.toThrow();
  await w.stored.until(MO, id, { State: 'Confirmed' }); await expectStock(w, part, { onHand: 3 }); await expectStock(w, made, { onHand: 0 });
});

flow('MRP-07', async (w) => {
  const { ems, as } = w; const { part, made } = await recipe(w, 10); let id = '';
  await as(MU, async () => { id = await order(w, made, 3); });
  await components(w, id);
  await as(MU, async () => { await ems.open(MO, id); await ems.press('Confirm'); await ready(w, id); });
  await expectStock(w, part, { onHand: 10, reserved: 6 });
  await as(MU, async () => { await ems.open(MO, id); await ems.press('Cancel'); await ems.expectSaved(MO, id, { State: 'Cancelled' }, 90_000); await ems.expectNoButtons('Confirm', 'Produce All', 'Cancel'); await ems.expectReadOnly('Source'); });
  await expectStock(w, part, { onHand: 10, reserved: 0 });
});

flow('MRP-08', async (w) => {
  const { ems, as, also } = w; const { part, made } = await recipe(w, 0); await putInStock(w, made, 3); let id = '';
  await as(MU, async () => {
    await ems.openNew(UB); await ems.fill({ Product: made }); await ems.fill({ Quantity: 1 });
    await also('the bill of materials of the product is filled in by itself', () => ems.expectShown({ 'Bill of Material': /\S/ }));
    await ems.fill({ 'Bill of Material': made }); id = await ems.submit(); await ems.open(UB, id); await ems.expectShown({ Status: 'Draft', Unit: 'Units', 'Bill of Material': /\S/ });
    await ems.press('Unbuild'); await ems.expectSaved(UB, id, { Status: 'Done' }, 120_000); await ems.expectNoButtons('Unbuild'); await ems.expectReadOnly('Quantity'); await ems.expectCannotDelete();
  });
  await expectStock(w, made, { onHand: 2 }); await expectStock(w, part, { onHand: 2 });
});

flow('MRP-09', async (w) => {
  const { ems, stored, as } = w; const { part, made } = await recipe(w, 0), noBill = await product(w, 'loose', 0); let id = '';
  await as(MU, async () => {
    await ems.openNew(UB); await ems.fill({ Product: made }); await ems.fill({ 'Bill of Material': made, Quantity: 0 }); console.log('REFUSED', await ems.expectRefused(/unbuild must be positive/i));
    await ems.openNew(UB); await ems.fill({ Product: noBill }); await ems.fill({ Quantity: 1 }); console.log('REFUSED', await ems.expectRefused(/Bill of Material/));
    await ems.openNew(UB); await ems.fill({ Product: made }); await ems.fill({ 'Bill of Material': made, Quantity: 1 }); id = await ems.submit(); await ems.open(UB, id); await ems.press('Unbuild');
  });
  await expect(stored.until(UB, id, { Status: 'Done' }, 40_000), 'must not be done without stock').rejects.toThrow();
  await expectStock(w, made, { onHand: 0 }); await expectStock(w, part, { onHand: 0 });
});

/** A confirmed order with one work order, on an own work center. */
async function withWork(w: World) {
  const r = await recipe(w, 10, true); let id = '';
  await w.as(MU, async () => { id = await order(w, r.made, 1); });
  await components(w, id);
  await w.as(MU, async () => { await w.ems.open(MO, id); await w.ems.press('Confirm'); await w.ems.expectSaved(MO, id, { State: 'Confirmed' }, 90_000); });
  const wo = (await w.stored.untilRelated(MO, id, 'Work Orders', 1, ['Status']))[0].rowId; await w.stored.until(WO, wo, { Status: 'Ready' });
  return { ...r, id, wo };
}

flow('MRP-10', async (w, info) => {
  info.setTimeout(600_000);
  const { ems, stored, seen, as, also } = w; const { id, wo } = await withWork(w);
  // The workflows behind the buttons write the time lines some seconds later. A person pauses for minutes, so the next button waits until the line of the one before is written.
  const lines = (begun: number, ended: number) => expect.poll(async () => { const t = await seen.related(WO, wo, 'Time', ['Start Date', 'End Date']); return [t.length, t.filter(x => x['End Date']).length]; }, { message: 'time lines begun and ended', timeout: 90_000, intervals: [1000] }).toEqual([begun, ended]);
  await as(MU, async () => {
    await ems.open(WO, wo); await ems.press('Start'); await ems.expectSaved(WO, wo, { Status: 'In Progress' }, 90_000); await lines(1, 0);
    await also('the manufacturing order reads In Progress', async () => { await ems.open(MO, id); await ems.expectShown({ State: 'In Progress' }); });
    await ems.open(WO, wo); await ems.press('Pause'); await expect.poll(async () => (await ems.open(WO, wo), await ems.buttons()), { timeout: 90_000 }).toContain('Start'); await lines(1, 1);
    await ems.press('Start'); await expect.poll(async () => (await ems.open(WO, wo), await ems.buttons()), { timeout: 90_000 }).toContain('Pause'); await lines(2, 1);
    await ems.press('Done'); await ems.expectSaved(WO, wo, { Status: 'Finished', End: /\d/ }, 90_000); await ems.expectNoButtons('Start', 'Pause', 'Done');
  });
  await also('two time lines on the work center', async () => { const t = await stored.untilRelated(WO, wo, 'Time', 2, ['End Date']); expect(t.map(x => !!x['End Date'])).toEqual([true, true]); });
  await also('Real Duration is the time of the two lines, in minutes with two decimals', async () => {
    const t = await stored.untilRelated(WO, wo, 'Time', 2, ['Start Date', 'End Date', 'Duration']), at = (v: string) => Date.parse(v.replace(' ', 'T'));
    const minutes = t.map(x => Math.round((at(x['End Date']) - at(x['Start Date'])) / 600) / 100), want = minutes.reduce((a, b) => a + b, 0);       // mrp_workcenter.py:488-501
    console.log('TIME LINES ' + JSON.stringify(t.map((x, i) => ({ start: x['Start Date'], end: x['End Date'], stored: x.Duration, minutes: minutes[i] }))));
    expect(want, 'the lines have a length').toBeGreaterThan(0);
    await stored.until(WO, wo, { 'Real Duration': v => Math.abs(parseFloat(v.replace(/,/g, '')) - want) <= 0.02 });
  });
  await also('the order reads To Close', () => stored.until(MO, id, { State: 'To Close' }));
});

flow('MRP-11', async (w, info) => {
  info.setTimeout(600_000);
  const { ems, stored, name, as } = w; const { wo, center } = await withWork(w); const reason = name('blade change');
  await ems.create('Productivity Losses', { 'Blocking Reason': reason, Category: 'Availability', 'Is a Blocking Reason': true });
  await as(MU, async () => {
    await ems.open(WC, center.id); await ems.expectButtons('Block'); await ems.press('Block', { fill: { 'Blocking Reason': reason }, of: 'Work Centers' });
    await ems.expectSaved(WC, center.id, { Status: /Blocked/ }, 90_000);
    await ems.open(WO, wo); await ems.press('Start');
  });
  await expect(stored.until(WO, wo, { Status: 'In Progress' }, 40_000), 'no work starts on a blocked work center').rejects.toThrow();
  await as(MU, async () => {
    await ems.open(WC, center.id); await ems.press('Unblock'); await ems.expectSaved(WC, center.id, { Status: /Normal|Done|Progress/ }, 90_000);
    await ems.open(WO, wo); await ems.press('Start'); await ems.expectSaved(WO, wo, { Status: 'In Progress' }, 90_000); await ems.press('Done'); await ems.expectSaved(WO, wo, { Status: 'Finished' }, 90_000);
  });
});

flow('MRP-12', async (w, info) => {
  info.setTimeout(600_000);
  const { ems, stored, as, also } = w; const { part, made } = await recipe(w, 10); let id = '';
  await as(MU, async () => { id = await order(w, made, 5); });
  await components(w, id);
  await as(MU, async () => {
    await ems.open(MO, id); await ems.press('Confirm'); await ready(w, id);
    await ems.open(MO, id); await ems.set('Quantity Producing', -2); console.log('REFUSED', await ems.expectRefused(/greater than or equal to 0|fill in|correct/i, ems.clickSave));
    await ems.open(MO, id); await ems.set('Quantity Producing', 2); await ems.save(); await ems.press('Produce All');
  });
  await also('Produce All with 2 of 5 typed makes nothing', async () => { await expect(stored.until(MO, id, { State: 'Done' }, 30_000)).rejects.toThrow(); await expectStock(w, made, { onHand: 0 }); });
  await as(MU, async () => { await ems.open(MO, id); await ems.press('Produce'); await ems.expectSaved(MO, id, { State: 'Done' }, 120_000); });
  await expectStock(w, made, { onHand: 2 }); await expectStock(w, part, { onHand: 6 });
  await expect.poll(async () => (await ofProduct(w, MO, made, ['State', 'Quantity To Produce', 'Backorder of'])).filter(r => r.rowId !== id).map(r => `${r.State}|${parseFloat(r['Quantity To Produce'])}|${r['Backorder of'] ? 'of' : ''}`), { timeout: 90_000 }).toEqual(['Confirmed|3|of']);
});

flow('MRP-13', async (w) => {
  const { ems, as } = w; const { made, center } = await recipe(w, 0, true); const bom = (await ofProduct(w, BOM, made))[0].rowId;
  await as(MU, async () => {
    for (const s of [BOM, WC, 'Operations', 'Work Center Tags', 'Productivity Losses']) { await ems.openList(s); await ems.expectCannotAdd(); }
    await ems.open(BOM, bom); await ems.expectReadOnly('Quantity', 'Product', 'Reference'); await ems.expectCannotDelete();
    await ems.open(WC, center.id); await ems.expectReadOnly('Work Center', 'Cost per hour'); await ems.expectCannotDelete();
    for (const s of [MO, WO, UB]) { await ems.openList(s); await ems.expectCanAdd(); }
    await ems.expectInMenu(MO, BOM, WC);
  });
});

flow('MRP-14', async (w) => {
  const { ems, as } = w; const { made, center } = await recipe(w, 0, true); const bom = (await ofProduct(w, BOM, made))[0].rowId; const id = await order(w, made, 1); await components(w, id);
  for (const role of ['Inventory User', 'CEO']) await as(role, async () => {
    await ems.openList(MO); await ems.expectCannotAdd(); await ems.expectListed(made);
    await ems.open(MO, id); await ems.expectShown({ State: 'Draft', Product: made }); await ems.expectNoButtons('Confirm', 'Cancel', 'Produce All', 'Duplicate', 'Update BoM'); await ems.expectReadOnly('Source'); await ems.expectCannotDelete();
    await ems.openList(BOM); await ems.expectCannotAdd(); await ems.open(BOM, bom); await ems.expectReadOnly('Quantity'); await ems.expectCannotDelete();
    if (role === 'CEO') { await ems.openList(WC); await ems.expectCannotAdd(); await ems.expectListed(center.title); await ems.openList('Production Dashboard'); await expect(ems.page).toHaveURL(/\/app\//); }
    else await ems.expectNotInMenu(WC, WO, UB);
  });
});

flow('MRP-15', async (w) => {
  const { ems, as } = w;
  for (const role of ['Sales Manager', 'HR Officer']) await as(role, async () => {
    await ems.openList(role === 'Sales Manager' ? 'Orders' : 'Employees'); await ems.expectNotInMenu(MO, BOM, WO, UB, WC, 'Operations');
    for (const s of [MO, BOM, WO, UB, WC]) await ems.expectNoAccess(s);
  });
});

flow('MRP-16', async (w) => {
  const { ems, stored, name, as } = w; const tag = name('oak'), loss = name('no glue');
  await as(MA, async () => {
    const t = await ems.create('Work Center Tags', { 'Tag Name': tag }); await ems.expectSaved('Work Center Tags', t, { 'Tag Name': tag });
    const l = await ems.create('Productivity Losses', { 'Blocking Reason': loss, Category: 'Availability' }); await ems.expectSaved('Productivity Losses', l, { 'Blocking Reason': loss, Category: 'Availability' });
    await ems.openNew('Work Center Tags'); await ems.fill({ 'Tag Name': tag }); console.log('REFUSED', await ems.expectRefused(/unique|already|exist|duplicate|repeat/i));
  });
  expect(await stored.find('Work Center Tags', tag)).toHaveLength(1);
});
