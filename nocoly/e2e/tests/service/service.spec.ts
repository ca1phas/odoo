import { expect, flows, World } from '../../lib/test';
const { flow, blocked } = flows(__filename);

const STOCK = 'WH/Stock';
/** A goods product with its variant. */
async function goods(w: World, n: string, price = 100) {
  const id = await w.ems.create('Products', { Name: n, 'Sales Price': price, 'Sales Taxes': '10% G', 'Track Inventory': true });
  await w.stored.untilRelated('Products', id, 'Variants', 1); return id;
}
async function labourItem(w: World, n: string) {
  const id = await w.ems.create('Products', { Name: n, 'Product Type': 'Service', 'Sales Price': 80 });
  await w.stored.untilRelated('Products', id, 'Variants', 1); return id;
}
/** 5 pieces on the shelf, by a first count. */
async function onShelf(w: World, product: string, qty = 5) {
  const id = await w.ems.create('Stock', { Product: product, Location: STOCK, Counted: qty }, 'Stock');
  await w.ems.open('Stock', id); await w.ems.press('Apply'); await w.stored.until('Stock', id, { 'On Hand': qty }); return id;
}
async function team(w: World, n: string) { await w.ems.create('Maintenance Teams', { 'Team Name': n }); return n; }
async function model(w: World, maker: string, mdl: string) {
  await w.ems.create('Manufacturers', { Name: maker });
  await w.ems.create('Models', { 'Model name': mdl, Manufacturer: maker, 'Vehicle Type': 'Car', 'Seating Capacity': 5 });
}
async function person(w: World, n: string) { await w.ems.create('Contacts', { Name: n, Country: 'Malaysia' }, 'Contacts'); return n; }
async function car(w: World, plate = 'plate', extra: Record<string, string> = {}) {
  const maker = w.name('maker'), mdl = w.name('model'), reg = w.name(plate); await model(w, maker, mdl);
  const id = await w.ems.create('Vehicles', { Model: mdl, 'License Plate': reg, ...extra });
  await w.stored.until('Vehicles', id, { Name: v => v.includes(reg) }); return { id, reg, mdl, maker, full: `${maker}/${mdl}/${reg}` };
}

flow('SERVICE-01', async (w) => {
  const { ems, stored, seen, name, as, also } = w;
  const customer = await person(w, name('customer')), machine = name('espresso'), part = name('pump'), labour = name('labour'), fault = name('leaks');
  await goods(w, machine, 2500); await goods(w, part, 120); await labourItem(w, labour); const shelf = await onShelf(w, part);
  const id = await as('Inventory User', async () => {
    await ems.openNew('Repair Orders'); await ems.fill({ Customer: customer, 'Product to Repair': machine, 'Repair Description': fault });
    await ems.tab('Parts'); await ems.addRow('Parts', { Product: part, Demand: 1 });
    await ems.tab('Services'); await ems.addRow('Services', { Service: labour, Quantity: 1 });
    const id = await ems.submit();
    await ems.expectSaved('Repair Orders', id, { Status: 'New', 'Repair Reference': /^WH\/RO\/\d+/ });
    await ems.expectButtons('Confirm Repair', 'Cancel Repair'); await ems.expectNoButtons('Start Repair', 'End Repair');
    await ems.press('Confirm Repair'); await ems.expectSaved('Repair Orders', id, { Status: 'Confirmed', 'Parts Transfer': /\S/ });
    await ems.press('Start Repair'); await ems.expectSaved('Repair Orders', id, { Status: 'Under Repair' });
    await ems.press('End Repair'); await ems.expectSaved('Repair Orders', id, { Status: 'Repaired' }, 120_000);
    await ems.expectNoButtons('Cancel Repair', 'End Repair');
    await also('Create Invoice makes a draft invoice', async () => {
      await ems.press('Create Invoice'); await seen.until('Repair Orders', id, { Invoices: /\S/ }, 90_000);
    });
    return id;
  });
  await stored.until('Stock', shelf, { 'On Hand': 4 });
  await stored.until('Repair Orders', id, { Status: 'Repaired' });
});

flow('SERVICE-02', async (w) => {
  const { ems, stored, seen, name, as } = w;
  const machine = name('grinder'), part = name('gasket'); await goods(w, machine); await goods(w, part, 15); const shelf = await onShelf(w, part);
  await as('Inventory User', async () => {
    await ems.openNew('Repair Orders'); await ems.fill({ 'Product to Repair': machine, 'Repair Description': name('noise') });
    await ems.tab('Parts'); await ems.addRow('Parts', { Product: part, Demand: 1 });
    const id = await ems.submit();
    await ems.open('Repair Orders', id); await ems.press('Confirm Repair'); await ems.expectSaved('Repair Orders', id, { Status: 'Confirmed', 'Parts Transfer': /\S/ });
    await expect.poll(async () => (await seen.get('Stock', shelf, ['On Hand', 'Reserved']))?.Reserved, { timeout: 60_000 }).toMatch(/^1(\.0+)?$/);
    await ems.press('Cancel Repair'); await ems.expectSaved('Repair Orders', id, { Status: 'Cancelled' });
    await expect.poll(async () => (await seen.get('Stock', shelf, ['On Hand', 'Reserved']))?.Reserved, { timeout: 60_000 }).toMatch(/^(0(\.0+)?)?$/);
    await ems.expectButtons('Set to Draft'); await ems.expectNoButtons('Confirm Repair', 'Start Repair', 'Cancel Repair');
    await ems.expectCannotDelete();
    await ems.press('Set to Draft'); await ems.expectSaved('Repair Orders', id, { Status: 'New' });
    await ems.expectButtons('Confirm Repair');
  });
  await stored.until('Stock', shelf, { 'On Hand': 5 });
});

flow('SERVICE-03', async (w) => {
  const { ems, stored, name, as, also } = w;
  const machine = name('machine'), part = name('valve'), labour = name('labour'), tag = name('tag'); await goods(w, machine); await goods(w, part); await labourItem(w, labour);
  await as('Inventory Administrator', async () => {
    await ems.openNew('Repair Orders'); await ems.expectNotOffered('Product to Repair', labour);
    await ems.fill({ 'Product to Repair': machine });
    await also('a part with demand -1 is refused', async () => {
      await ems.tab('Parts'); await ems.addRow('Parts', { Product: part, Demand: -1 });
      // HAP marks the line and says this under the table; the helper's expectRefused does not read that place
      const n = ems.writes.length; await ems.page.getByRole('button', { name: 'Submit', exact: true }).click();
      await expect(ems.page.getByText('Please enter correct Parts')).toBeVisible(); expect(ems.writes.slice(n).filter(x => x.ok), 'nothing was stored').toEqual([]);
      await ems.openRow('Parts', 1);                                        // the line's own window
      await expect(ems.page.getByText(/can not enter negative quantities/i).first(), 'the line says why').toBeVisible();
    });
    await ems.openNew('Repair Orders');
    await also('Operation Type and Location are required', async () => {
      const clear = async (f: string) => { const l = ems.field(f); await l.hover(); await l.locator('.hap-select-clear').first().click({ timeout: 5000 }).catch(async () => { await l.getByRole('combobox').first().focus(); await ems.page.keyboard.press('Backspace'); }); };
      await clear('Operation Type'); await clear('Location');
      await ems.expectRefused(/Operation Type|Location|required|fill/i);
    });
    const t = await ems.create('Repair Tags', { 'Tag Name': tag }); await ems.expectSaved('Repair Tags', t, { 'Tag Name': tag });
    await ems.openNew('Repair Tags'); await ems.fill({ 'Tag Name': tag });
    await ems.expectRefused(/exist|duplicate|unique|already|repeat|used/i);
  });
  expect(await stored.find('Repair Tags', tag)).toHaveLength(1);
});

flow('SERVICE-04', async (w) => {
  const { ems, name, as } = w;
  const machine = name('machine'), what = name('read only'); await goods(w, machine);
  const id = await ems.create('Repair Orders', { 'Product to Repair': machine, 'Repair Description': what });
  await as('CEO', async () => {
    await ems.openList('Repair Orders', 'All'); await ems.expectCannotAdd(); await ems.expectListed(machine);
    await ems.open('Repair Orders', id); await ems.expectShown({ Status: 'New' });
    await ems.expectNoButtons('Confirm Repair', 'Cancel Repair', 'Create Quotation'); await ems.expectReadOnly('Repair Description');
  });
  await as('POS Cashier', async () => {
    await ems.openList('Sessions'); await ems.expectNotInMenu('Repair Orders', 'Repair Tags', 'Maintenance Requests', 'Vehicles');
    await ems.expectNoAccess('Repair Orders');
  });
});

flow('SERVICE-05', async (w) => {
  const { ems, stored, name, day, as, also } = w;
  const tm = await team(w, name('team')), eq = name('grinder'), subj = name('loud noise');
  const equipment = await ems.create('Equipment', { 'Equipment Name': eq, 'Maintenance Team': tm });
  const id = await as('Employee', async () => {
    const id = await ems.create('Maintenance Requests', { Subjects: subj, Equipment: eq, Priority: 'High' });
    await ems.expectSaved('Maintenance Requests', id, { Team: tm, Stage: 'New Request', State: 'In Progress', 'Maintenance Type': 'Corrective', 'Request Date': day(0) });
    return id;
  });
  await as('Maintenance Manager', async () => {
    await ems.open('Maintenance Requests', id);
    await ems.fill({ Stage: 'In Progress' }); await ems.save(); await ems.expectSaved('Maintenance Requests', id, { Stage: 'In Progress' });
    await ems.fill({ Stage: 'Repaired' }); await ems.save(); await ems.expectSaved('Maintenance Requests', id, { Stage: 'Repaired' });
    await ems.fill({ State: 'Done' }); await ems.save(); await ems.expectSaved('Maintenance Requests', id, { State: 'Done', 'Close Date': day(0) });
  });
  await also('the equipment lists the request', async () => { await stored.untilRelated('Equipment', equipment, 'Maintenance', 1); });
});

flow('SERVICE-06', async (w) => {
  const { ems, name, as } = w;
  const eq = name('press'); const id = await ems.create('Equipment', { 'Equipment Name': eq });
  await as('Employee', async () => {
    for (const s of ['Equipment', 'Maintenance Teams', 'Equipment Categories', 'Maintenance Stages']) { await ems.openList(s); await ems.expectCannotAdd(); }
    await ems.open('Equipment', id); await ems.expectShown({ 'Equipment Name': eq }); await ems.expectNoButtons('Archive'); await ems.expectCannotDelete(); await ems.expectReadOnly('Equipment Name');
    await ems.openList('Maintenance Requests'); await ems.expectCanAdd(); await ems.expectNotInMenu('Vehicles', 'Repair Orders');
    await ems.expectNoAccess('Vehicles');
  });
});

flow('SERVICE-07', async (w) => {
  const { ems, stored, name, as } = w;
  const cat = name('category'), tm = name('team'), a = name('grinder A'), b = name('frother B'), serial = name('SN');
  await as('Maintenance Manager', async () => {
    await ems.create('Equipment Categories', { 'Category Name': cat }); await ems.create('Maintenance Teams', { 'Team Name': tm });
    const first = await ems.create('Equipment', { 'Equipment Name': a, 'Equipment Category': cat, 'Maintenance Team': tm, 'Serial Number': serial });
    await ems.expectSaved('Equipment', first, { Active: 'on', 'Serial Number': serial });
    await ems.openNew('Equipment'); await ems.fill({ 'Equipment Name': b, 'Serial Number': serial });
    await ems.expectRefused(/exist|duplicate|unique|already|repeat|used/i); await ems.closeErrors();
    const box = ems.field('Serial Number').getByRole('textbox').first(); await box.click(); await box.press('ControlOrMeta+a'); await box.pressSequentially(serial + '-2'); await box.press('Tab'); await expect(box).toHaveValue(serial + '-2');
    const second = await ems.submit();
    await ems.open('Equipment', second); await ems.press('Archive'); await ems.expectSaved('Equipment', second, { Active: 'off' });
    await ems.expectButtons('Unarchive'); await ems.press('Unarchive'); await ems.expectSaved('Equipment', second, { Active: 'on' });
  });
  expect(await stored.find('Equipment', serial)).toHaveLength(2);
});

flow('SERVICE-08', async (w) => {
  const { ems, stored, seen, name, day, as, also } = w;
  const tm = await team(w, name('team')), eq = name('frother'), subj = name('descaling');
  await ems.create('Equipment', { 'Equipment Name': eq, 'Maintenance Team': tm });
  const start = day(2), end = day(75);
  const d = new Date(start + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); const next = d.toISOString().slice(0, 10);
  await as('Maintenance Manager', async () => {
    await ems.openNew('Maintenance Requests'); await ems.fill({ Subjects: subj, Equipment: eq, 'Maintenance Type': 'Preventive', Recurrent: true, 'Repeat Every': 0, 'Repeat Unit': 'Months', Until: 'Forever' });
    await ems.expectRefused(/cannot be less than 1/); await ems.closeErrors();
    await ems.fill({ 'Repeat Every': 1, Until: 'Until' });
    await ems.expectRefused(/End Date/); await ems.closeErrors();
    await ems.fill({ 'End Date': end, 'Scheduled Date': `${start} 09:00`, 'Scheduled End': `${start} 11:00` });
    const id = await ems.submit();
    await also('a saved request stands in the first stage', () => seen.until('Maintenance Requests', id, { Stage: 'New Request' }));
    await ems.expectSaved('Maintenance Requests', id, { State: 'In Progress', Duration: v => /^0?2([.:]00)?/.test(v) });
    await ems.fill({ State: 'Done' }); await ems.save(); await ems.expectSaved('Maintenance Requests', id, { State: 'Done' });
  });
  await expect.poll(async () => (await stored.find('Maintenance Requests', subj)).length, { timeout: 90_000 }).toBe(2);
  const rows = await stored.find('Maintenance Requests', subj, ['State', 'Scheduled Date', 'Recurrent', 'Team']);
  const fresh = rows.find(r => r.State === 'In Progress')!; expect(fresh, 'the new request is In Progress').toBeTruthy();
  expect(fresh['Scheduled Date'].slice(0, 10)).toContain(next); expect(fresh.Recurrent).toBe('on'); expect(fresh.Team).toBe(tm);
});

flow('SERVICE-09', async (w) => {
  const { ems, name, day, as } = w;
  const tm = await team(w, name('team')), subj = name('door');
  await as('Maintenance Manager', async () => {
    await ems.openNew('Maintenance Requests'); await ems.fill({ Subjects: subj });
    const shown = await ems.value('Team'); console.log('team filled by itself: ' + JSON.stringify(shown));
    if (!shown) { await ems.expectRefused(/Team/); await ems.closeErrors(); }
    await ems.fill({ Team: tm, 'Scheduled Date': `${day(3)} 14:00`, 'Scheduled End': `${day(3)} 13:00` });
    await ems.expectRefused(/end cannot be earlier than the start/); await ems.closeErrors();
    await ems.openNew('Maintenance Requests'); await ems.fill({ Subjects: subj, Team: tm, 'Scheduled End': `${day(3)} 13:00` });
    await ems.expectRefused(/both the Scheduled Date and the Scheduled End/); await ems.closeErrors();
    await ems.openNew('Maintenance Requests'); await ems.fill({ Subjects: subj, Team: tm }); const id = await ems.submit();
    await ems.open('Maintenance Requests', id); await ems.press('Cancel'); await ems.expectSaved('Maintenance Requests', id, { State: 'Cancelled' });
    await ems.expectButtons('Reopen Request'); await ems.press('Reopen Request'); await ems.expectSaved('Maintenance Requests', id, { State: 'In Progress', Stage: 'New Request' });
    await ems.expectNoButtons('Reopen Request');
  });
});

flow('SERVICE-10', async (w) => {
  const { ems, stored, seen, name, day, as } = w;
  const driver = await person(w, name('driver')), maker = name('maker'), mdl = name('model'), plate = name('plate');
  const id = await as('Fleet Manager', async () => {
    await model(w, maker, mdl);
    const id = await ems.create('Vehicles', { Model: mdl, 'License Plate': plate, Driver: driver });
    await ems.expectSaved('Vehicles', id, { Name: `${maker}/${mdl}/${plate}`, Active: 'on' });
    await seen.untilRelated('Vehicles', id, 'Assignment Logs', 1);
    const r1 = await ems.create('Odometer Readings', { Vehicle: `${maker}/${mdl}/${plate}`, 'Odometer Value': 12000 }); 
    await ems.expectSaved('Odometer Readings', r1, { Date: day(0), Driver: driver });
    const r2 = await ems.create('Odometer Readings', { Vehicle: `${maker}/${mdl}/${plate}`, 'Odometer Value': 12640 });
    await ems.expectSaved('Odometer Readings', r2, { 'Distance (km)': 640 });
    await ems.openNew('Odometer Readings'); await ems.fill({ Vehicle: `${maker}/${mdl}/${plate}`, 'Odometer Value': 12500 });
    await ems.expectRefused(/lower than the previous one/);
    return id;
  });
  await stored.until('Vehicles', id, { 'Last Odometer': 12640 });
  const v = await stored.get('Vehicles', id, ['Seating Capacity']); console.log('seats ' + v!['Seating Capacity']);
});

flow('SERVICE-11', async (w) => {
  const { ems, stored, seen, name, day, as } = w;
  const c = await car(w), what = name('oil change'), type = name('oil type');
  await ems.create('Service Types', { Name: type, Category: 'Service' });
  await ems.create('Odometer Readings', { Vehicle: c.full, 'Odometer Value': 12000 });
  await stored.until('Vehicles', c.id, { 'Last Odometer': 12000 });
  await as('Fleet Manager', async () => {
    const s = await ems.create('Services', { Description: what, 'Service Type': type, Vehicle: c.full, Cost: 350, 'Odometer Value': 12700 });
    await ems.expectSaved('Services', s, { Stage: 'New', Odometer: /\S/ });
    await seen.untilRelated('Vehicles', c.id, 'Costs', 1);
    await ems.openNew('Services'); await ems.fill({ 'Service Type': type, Vehicle: c.full, 'Odometer Value': 12600 });
    await ems.expectRefused(/lower than the previous one/);
    await ems.openNew('Services'); await ems.fill({ 'Service Type': type, Vehicle: c.full, Date: day(0), 'End of Service': day(-1) });
    await ems.expectRefused(/end must be on or after/);
  });
  await stored.until('Vehicles', c.id, { 'Last Odometer': 12700, 'Cost this Year': 350 }, 90_000);
});

flow('SERVICE-12', async (w) => {
  const { ems, seen, day, as } = w;
  const c = await car(w);
  const end = (() => { const d = new Date(day(0) + 'T00:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + 1); return d; })();
  const plus = (n: number) => new Date(end.getTime() + n * 864e5).toISOString().slice(0, 10);
  await as('Fleet Manager', async () => {
    await ems.openNew('Contracts'); await ems.fill({ Vehicle: c.full, 'Contract Start Date': day(0), 'Contract Expiration Date': day(-1) });
    await ems.expectRefused(/end date cannot be before the start date/);
    const id = await ems.create('Contracts', { Vehicle: c.full, Type: 'Leasing', 'Recurring Cost': 950, 'Contract Start Date': day(0) });
    await ems.expectSaved('Contracts', id, { Status: 'Running', 'Contract Expiration Date': v => v.length > 0 }, 90_000);
    const got = (await seen.get('Contracts', id, ['Contract Expiration Date']))!['Contract Expiration Date'];
    console.log('expiry ' + got);
    await ems.press('Renew');
    await expect.poll(async () => (await seen.related('Vehicles', c.id, 'Contracts')).length, { timeout: 90_000 }).toBe(2);
    const all = await seen.related('Vehicles', c.id, 'Contracts');
    const renewal = all.find(r => r.rowId !== id)!.rowId;
    await ems.expectSaved('Contracts', renewal, { Status: 'New', 'Contract Start Date': v => v.length > 0 }, 90_000);
    await ems.press('Close', { ok: 'Close' });   // its window's button is called Close, which the helper skips by default await ems.expectSaved('Contracts', renewal, { Status: 'Closed' });
    await ems.press('Reactivate'); await ems.expectSaved('Contracts', renewal, { Status: 'New' }, 90_000);
    const a = await seen.get('Contracts', renewal, ['Contract Start Date', 'Recurring Cost']);
    const b = got.slice(0, 10).split('/'); const iso = got.includes('/') ? `${b[2]}-${b[1]}-${b[0]}` : got.slice(0, 10);
    const nextDay = new Date(Date.parse(iso + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
    expect(a!['Contract Start Date']).toContain(nextDay); expect(Number(a!['Recurring Cost'])).toBe(950);
    expect([plus(0), plus(-1)], 'the lease ends a year after it starts').toContain(iso);
  });
});

flow('SERVICE-13', async (w) => {
  const { ems, stored, name, day, as } = w;
  const a = await person(w, name('driver Aina')), b = await person(w, name('driver Badrul'));
  const c = await car(w, 'plate', { Driver: a });
  await stored.untilRelated('Vehicles', c.id, 'Assignment Logs', 1);
  await as('Fleet Manager', async () => {
    await ems.open('Vehicles', c.id); await ems.expectNoButtons('Apply New Driver');
    await ems.fill({ 'Future Driver': b }); await ems.save(); await ems.expectSaved('Vehicles', c.id, { 'Future Driver': b, Driver: a });
    await ems.expectButtons('Apply New Driver'); await ems.press('Apply New Driver');
    await ems.expectSaved('Vehicles', c.id, { Driver: b, 'Future Driver': '' }, 90_000);
    await ems.expectNoButtons('Apply New Driver');
  });
  await expect.poll(async () => (await stored.related('Vehicles', c.id, 'Assignment Logs', ['Driver', 'End Date'])).map(r => `${r.Driver.includes('Aina') ? 'Aina' : 'Badrul'}:${r['End Date'] ? 'ended' : 'open'}`).sort().join(' '), { timeout: 90_000 }).toBe('Aina:ended Badrul:open');
});

flow('SERVICE-14', async (w) => {
  const { ems, stored, name, as } = w;
  const tag = name('pool'), c = await car(w);
  await as('Fleet Manager', async () => {
    await ems.openNew('Vehicles'); await ems.fill({ 'License Plate': name('no model') }); await ems.expectRefused(/Model/); await ems.closeErrors();
    await ems.create('Vehicle Tags', { 'Tag Name': tag });
    await ems.openNew('Vehicle Tags'); await ems.fill({ 'Tag Name': tag }); await ems.expectRefused(/exist|duplicate|unique|already|repeat|used/i);
    await ems.open('Vehicles', c.id); await ems.expectCannotDelete();
  });
  expect(await stored.find('Vehicle Tags', tag)).toHaveLength(1);
  await as('CEO', async () => { await ems.openList('Vehicles', 'All'); await ems.expectCannotAdd(); await ems.open('Vehicles', c.id); await ems.expectReadOnly('License Plate'); await ems.expectNoButtons('Apply New Driver', 'Email the Drivers'); await ems.expectCannotDelete(); });
  await as('Inventory User', async () => { await ems.openList('Repair Orders'); await ems.expectNotInMenu('Vehicles', 'Contracts', 'Maintenance Requests'); });
  await as('POS Cashier', async () => { await ems.openList('Sessions'); await ems.expectNotInMenu('Vehicles', 'Equipment'); await ems.expectNoAccess('Vehicles'); });
});

blocked('SERVICE-15');
blocked('SERVICE-16');
