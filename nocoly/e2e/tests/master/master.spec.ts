import { expect, flows, World } from '../../lib/test';
import { api } from '../../lib/admin';
import { APP, screen } from '../../lib/data';
const { flow } = flows(__filename);

/** A number nobody else has: for barcodes, codes and account numbers. */
const digits = (n = 12) => (String(Date.now()) + String(Math.floor(Math.random() * 1e6))).slice(-n);
const DUP = /duplicat|already/i;

/** A product made as admin, with the variant the automation makes. */
async function product({ ems, stored }: World, name: string, more: Record<string, any> = {}) {
  const id = await ems.create('Products', { Name: name, 'Sales Price': 20, ...more });
  const [v] = await stored.untilRelated('Products', id, 'Variants', 1);
  return { id, variant: v.rowId };
}

flow('MASTER-01', async (w) => {
  const { ems, stored, name, as } = w; const desk = name('desk'), ref = name('ref'), code = digits(13); let p = '', v = '';
  await as('Product Manager', async () => {
    p = await ems.create('Products', { Name: desk, 'Sales Price': 120, Cost: 45.5, 'Internal Reference': ref });
    v = (await stored_(ems, p))[0];
    await ems.expectSaved('Products', p, { 'Product Type': 'Goods', Unit: 'Units', 'Sales Price': 120, Cost: 45.5 });
    await ems.expectCannotDelete();
    await ems.open('Product Variants', v);
    await ems.expectShown({ 'Internal Reference': ref, 'Sales Price': 120, Cost: 45.5 });
    await ems.expectReadOnly('Cost', 'Internal Reference');                // they are the product's while it has one variant
    await ems.fill({ Barcode: code }); await ems.save();
    await ems.open('Products', p); await ems.fill({ Cost: 47 }); await ems.save();
    await ems.expectSaved('Product Variants', v, { Barcode: code, Cost: 47 }, 90_000);
  });
  await stored.untilRelated('Products', p, 'Variants', 1);
  await stored.until('Product Variants', v, { Barcode: code, Cost: 47, 'Internal Reference': ref, Active: 'on' });
});

/** The id of the one variant, read with the role's own rights. */
async function stored_(ems: World['ems'], p: string): Promise<string[]> {
  const { Stored } = await import('../../lib/admin'); const s = new Stored(ems.page.request, false);
  await expect.poll(async () => (await s.related('Products', p, 'Variants').catch(() => [])).length, { message: 'one variant is made', timeout: 90_000 }).toBeGreaterThan(0);
  const v = await s.related('Products', p, 'Variants'); if (v.length) return v.map(x => x.rowId); return [];
}

flow('MASTER-02', async (w) => {
  const { ems, stored, name, as } = w; const first = name('first'), second = name('second'), ref = name('ref'), code = digits(13);
  const a = await product(w, first, { 'Internal Reference': ref });
  await ems.open('Product Variants', a.variant); await ems.fill({ Barcode: code }); await ems.save();
  await as('Product Manager', async () => {
    await ems.openNew('Products'); await ems.expectRefused(/Name/);
    await ems.openNew('Products'); await ems.fill({ Name: name('bad cost'), Cost: -1 }); await ems.expectRefused(/cost of a product can't be negative/i);
    await ems.openNew('Products'); await ems.fill({ Name: name('bad price') });
    await also_negative();
    await ems.openNew('Products'); await ems.fill({ Name: first }); await ems.expectRefused(DUP);
    const b = await ems.create('Products', { Name: second, 'Internal Reference': ref });
    await ems.expectSaved('Products', b, { 'Internal Reference': ref });
    const [bv] = await stored_(ems, b);
    await ems.open('Product Variants', bv); await ems.fill({ Barcode: code }); await ems.expectRefused(DUP, ems.clickSave);
  });
  for (const n of ['bad cost', 'bad price']) expect(await stored.find('Products', name(n)), `no product "${n}"`).toHaveLength(0);
  expect(await stored.find('Products', first), 'one product with the name').toHaveLength(1);

  async function also_negative() {
    await ems.set('Sales Price', '-1').catch(() => {});                    // the box may not take the minus at all
    const shown = await ems.value('Sales Price');
    if (/-/.test(shown || '')) await ems.expectRefused(/Sales Price|negative|greater|range|0/i);
    else console.log(`Sales Price box does not keep a minus: it shows "${shown}"`);
  }
});

flow('MASTER-03', async (w) => {
  const { ems, stored, name, as } = w; const size = name('size'), shirt = name('shirt'); let p = '';
  await as('Product Manager', async () => {
    const att = await ems.create('Attributes', { Attribute: size, 'Display Type': 'Radio' });
    for (const [value, extra] of [['S', 0], ['M', 0], ['L', 5]] as const) {
      await ems.open('Attributes', att); await ems.addRow('Attribute Values', extra ? { Value: value, 'Default Extra Price': extra } : { Value: value });
    }
    p = await ems.create('Products', { Name: shirt, 'Sales Price': 30 });
    await stored_(ems, p);
    await ems.open('Products', p);
    await ems.tab('Attributes & Variants');
    await ems.addRow('Attributes', { Attribute: size, Values: ['S', 'M', 'L'] });
    await ems.settled();
    if (await ems.page.getByText('Save', { exact: true }).filter({ visible: true }).count()) await ems.save();   // the product may still hold the new line as unsaved
  });
  // "Active" is a hidden field, which a list of related records does not give: each variant is read by itself
  const active = async () => {
    const all = await stored.related('Products', p, 'Variants', ['Sales Price', 'Attribute Values']), on: typeof all = [];
    for (const x of all) if ((await stored.get('Product Variants', x.rowId, ['Active']))?.Active === 'on') on.push(x);
    return on;
  };
  const lines = await stored.related('Products', p, 'Attributes', ['Values']);
  console.log('ATTRIBUTE LINES', JSON.stringify(lines)); expect(lines.map(l => l.Values.split(', ').sort()), 'one attribute line with its three values').toEqual([['L', 'M', 'S']]);
  await ems.open('Products', p); await ems.page.screenshot({ path: 'test-results/master-03-product.png' });
  for (const x of await stored.related('Products', p, 'Variants', ['Attribute Values'])) console.log('VARIANT', JSON.stringify({ ...x, ...await stored.get('Product Variants', x.rowId, ['Active', 'Sales Price']) }));
  await expect.poll(async () => (await active()).map(x => parseFloat(x['Sales Price'].replace(/[^\d.]/g, ''))).sort(), { message: 'three variants with their prices', timeout: 150_000, intervals: [3000] }).toEqual([30, 30, 35]);
  console.log('VARIANTS', JSON.stringify(await active()));
});

flow('MASTER-04', async (w) => {
  const { ems, stored, name, as } = w; const top = name('homeware'), sub = name('candleware'), vase = name('vase'), tag = name('eco');
  await as('Product Manager', async () => {
    const t = await ems.create('Product Categories', { Name: top });
    const c = await ems.create('Product Categories', { Name: sub, 'Parent Category': top });
    await ems.expectSaved('Product Categories', c, { 'Complete Name': `${top} / ${sub}` });
    const p = await ems.create('Products', { Name: vase, Category: `${top} / ${sub}` });
    await ems.expectSaved('Products', p, { Category: new RegExp(sub) });
    await ems.open('Product Categories', t); await ems.expectNotOffered('Parent Category', sub);
    await ems.open('Product Categories', c); console.log('category as Product Manager, Costing Method:', JSON.stringify(await ems.value('Costing Method')), 'Expense Account:', JSON.stringify(await ems.value('Expense Account')));
    await ems.create('Product Tags', { Name: tag });
    await ems.openNew('Product Tags'); await ems.fill({ Name: tag }); await ems.expectRefused(DUP);
  });
  await as('Accounting Administrator', async () => {                         // the accounting fields are for the accounting roles
    await ems.openNew('Product Categories'); await ems.fill({ Name: name('perpetual'), 'Inventory Valuation': 'Perpetual (at invoicing)' });
    const account = await ems.value('Expense Account'); console.log('Expense Account of a new category, as Accounting Administrator:', JSON.stringify(account));
    if (account) {                                                          // take the account away again
      const box = ems.field('Expense Account'); await box.hover(); const cross = box.getByRole('img', { name: /close/i }).or(box.getByRole('button', { name: /clear|close|remove/i }));
      if (await cross.count()) await cross.first().click({ force: true }); else { await box.getByRole('combobox').first().click({ force: true }); await box.getByRole('combobox').first().press('Backspace'); await box.getByRole('combobox').first().press('Tab'); }
      await expect.poll(() => ems.value('Expense Account'), { message: 'the expense account is taken away' }).toBe('');
    }
    await ems.expectRefused(/Perpetual valuation needs an Expense Account/);
  });
  expect(await stored.find('Product Categories', name('perpetual')), 'the refused category is not there').toHaveLength(0);
  expect(await stored.find('Product Tags', tag), 'one tag').toHaveLength(1);
});

flow('MASTER-05', async (w) => {
  const { ems, stored, name, day, as, also } = w; const desk = name('desk'); await product(w, desk);
  await as('Product Manager', async () => {
    const id = await (async () => { await ems.openNew('Pricelists'); await ems.fill({ 'Pricelist Name': name('list') }); await ems.addRow('Rules', { Product: desk, Apply: 'Fixed Price', 'Fixed Price': 8, 'Min. Quantity': 10, 'Start Date': `${day(0)} 00:00`, 'End Date': `${day(30)} 00:00` }); return ems.submit(); })();
    const rules = await expectRules(ems, id, 1);
    expect(rules[0]['Fixed Price']).toMatch(/8(\.00)?$/); expect(rules[0]['Min. Quantity']).toMatch(/^10/);
    const refused = async (label: string, r: Record<string, any>, why: RegExp, column: string) => { await ems.openNew('Pricelists'); await ems.fill({ 'Pricelist Name': name(label) }); await ems.addRow('Rules', r);
      console.log(`${label}: the form says ${await ems.expectRefused(/Please|correct|after|Fixed Price/i)}`); await ems.closeErrors();
      // the window of the line gives no reason (seen by this module and by SALES-07); the table itself is the last place: the cell, clicked and hovered
      await also(`the rule refused for "${label}" says why in the table`, async () => {
        const head = ems.field('Rules').getByText(column, { exact: true }).first(); await head.scrollIntoViewIfNeeded(); const box = (await head.boundingBox())!;
        await ems.page.mouse.move(box.x + box.width / 2, box.y + box.height + 12); await ems.page.mouse.down(); await ems.page.mouse.up();
        await expect.poll(async () => [...await ems.complaints(), ...await ems.page.getByText(why).filter({ visible: true }).allInnerTexts()].join(' | '), { message: 'the reason', timeout: 10_000 }).toMatch(why);
      }); };
    await refused('dates', { Product: desk, Apply: 'Fixed Price', 'Fixed Price': 8, 'Start Date': `${day(10)} 00:00`, 'End Date': `${day(1)} 00:00` }, /end date should be after the start date/i, 'End Date');
    await refused('noprice', { Product: desk, Apply: 'Fixed Price' }, /fill in Fixed Price|Fixed Price.{0,20}(required|empty)/i, 'Fixed Price');
    await ems.openNew('Pricelists'); await ems.fill({ 'Pricelist Name': name('zero') }); await ems.addRow('Rules', { Product: desk, Apply: 'Fixed Price', 'Fixed Price': 0 });
    await expectRules(ems, await ems.submit(), 1);
  });
  expect(await stored.find('Pricelists', name('dates'))).toHaveLength(0);
  expect(await stored.find('Pricelists', name('noprice'))).toHaveLength(0);
});
async function expectRules(ems: World['ems'], id: string, n: number) {
  const { Stored } = await import('../../lib/admin'); return new Stored(ems.page.request, false).untilRelated('Pricelists', id, 'Rules', n, ['Apply', 'Fixed Price', 'Min. Quantity', 'Start Date', 'End Date']);
}

flow('MASTER-06', async (w) => {
  const { ems, stored, name, as } = w; const desk = name('desk'), buyer = name('buyer'), list = name('list');
  await ems.create('Contacts', { Name: buyer, Country: 'Malaysia' }, 'Contacts'); await product(w, desk);
  const orders: string[] = [];
  await as('Sales Manager', async () => {
    await ems.openNew('Pricelists'); await ems.fill({ 'Pricelist Name': list }); await ems.addRow('Rules', { Product: desk, Apply: 'Fixed Price', 'Fixed Price': 15, 'Min. Quantity': 10 }); await expectRules(ems, await ems.submit(), 1);
    for (const qty of [2, 10]) {
      await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Pricelist: list, Warehouse: 'Shah Alam Warehouse' }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: desk, Quantity: qty }); orders.push(await ems.submit());
    }
    for (const s of ['Products', 'Product Categories', 'Units & Packagings']) { await ems.openList(s); await ems.expectCannotAdd(); }
  });
  for (const [i, price] of [20, 15].entries()) await expect.poll(async () => (await stored.related('Orders', orders[i], 'Order Lines', ['Unit Price'])).map(l => parseFloat(l['Unit Price'].replace(/[^\d.]/g, ''))), { message: `unit price of quotation ${i + 1}`, timeout: 45_000 }).toEqual([price]);
});

flow('MASTER-07', async (w) => {
  const { ems, stored, name, as } = w; const co = name('company'), person = name('buyer'), tin = 'C' + digits(11); let c = '', p = '', d = '';
  await as('Sales Manager', async () => {
    c = await ems.create('Contacts', { Name: co, 'Tax ID': tin, Street: '12 Jalan Ampang', City: 'Ampang', ZIP: '68000', Country: 'Malaysia', State: 'Selangor (MY)' }, 'Contacts');
    p = await ems.create('Contacts', { Name: person, Company: co, 'Job Position': 'Purchasing Manager' }, 'Contacts');
    d = await ems.create('Contacts', { Company: co, 'Address Type': 'Delivery', Street: 'Lot 5 Jalan Pelabuhan', City: 'Port Klang' }, 'Contacts');
    await ems.expectSaved('Contacts', p, { 'Display Name': `${co}, ${person}`, Street: '12 Jalan Ampang', City: 'Ampang', 'Tax ID': tin }, 90_000);
    await ems.expectSaved('Contacts', d, { 'Display Name': `${co}, Delivery`, Street: 'Lot 5 Jalan Pelabuhan', City: 'Port Klang' }, 90_000);
    await ems.openNew('Contacts'); await ems.expectRefused(/Contacts require a name|Name/);
    await ems.open('Contacts', c); await ems.expectNotOffered('Company', `${co}, ${person}`);
    const other = await ems.create('Contacts', { Name: name('other company') }, 'Contacts'); console.log('other company', other);
    await ems.open('Contacts', c); await ems.fill({ Company: name('other company') }); await ems.expectRefused(/contacts of its own/i, ems.clickSave);
  });
  await stored.until('Contacts', c, { Company: '' }, 10_000);
});

flow('MASTER-08', async (w) => {
  const { ems, stored, name, as } = w; const holder = name('holder'), code = 'T' + digits(6), acct = digits(12), sg = name('singapore');
  await ems.create('Contacts', { Name: holder, Country: 'Malaysia' }, 'Contacts');
  await as('Accounting Administrator', async () => {
    const s = await ems.create('States', { 'State Name': name('state'), 'State Code': code, Country: 'Malaysia' });
    await ems.expectSaved('States', s, { 'State Code': code, Country: 'Malaysia' });
    await new Promise(r => r(0));
    await ems.openNew('States'); await ems.fill({ 'State Name': name('state twice'), 'State Code': code, Country: 'Malaysia' }); await ems.expectRefused(DUP);
    await ems.create('Country Groups', { 'Group Name': name('group'), Countries: ['Malaysia', 'Singapore'] });
    const b = await ems.create('Bank Accounts', { 'Account Number': acct, 'Account Holder': holder });
    await ems.expectSaved('Bank Accounts', b, { 'Account Number': acct, 'Account Holder': new RegExp(holder) });
    const { Stored } = await import('../../lib/admin'); await expect.poll(async () => (await new Stored(ems.page.request, false).get('Bank Accounts', b, ['Account key']))?.['Account key'], { message: 'the account has its key', timeout: 60_000 }).not.toBe('');
    await ems.openNew('Bank Accounts'); await ems.fill({ 'Account Number': acct, 'Account Holder': holder }); await ems.expectRefused(/already has an account|duplicat/i);
    await ems.openList('Countries'); await ems.expectCannotAdd();
    await ems.openNew('Contacts'); await ems.fill({ Name: sg, Country: 'Singapore' });
    if (await ems.value('State') !== undefined) await ems.expectNotOffered('State', 'Selangor');
  });
  expect(await stored.find('States', name('state twice')), 'no second state').toHaveLength(0);
  expect(await stored.find('Bank Accounts', acct), 'one account').toHaveLength(1);
});

flow('MASTER-09', async (w) => {
  const { ems, stored, name, as } = w; const desk = name('desk'); const a = await product(w, desk);
  await as('Product Manager', async () => {
    await ems.open('Products', a.id); await ems.press('Archive'); await stored_wait(ems, 'Product Variants', a.variant, { Active: 'off' });
    await ems.openList('Products', 'List'); await ems.expectNotListed(desk);
    await ems.openList('Products', 'Archived'); await ems.expectListed(desk);
    await ems.open('Products', a.id, 'Archived'); await ems.expectButtons('Unarchive'); await ems.press('Unarchive'); await stored_wait(ems, 'Product Variants', a.variant, { Active: 'on' });
    await ems.openList('Products', 'List'); await ems.expectListed(desk);
  });
  await stored.until('Products', a.id, { Active: 'on' });
});
async function stored_wait(ems: World['ems'], sheet: string, id: string, want: Record<string, string>) {
  const { Stored } = await import('../../lib/admin'); await new Stored(ems.page.request, false).until(sheet, id, want, 90_000);
}

flow('MASTER-10', async (w) => {
  const { ems, stored, name, as } = w; const who = name('customer'); const c = await ems.create('Contacts', { Name: who, Country: 'Malaysia' }, 'Contacts');
  await as('Sales Manager', async () => {
    await ems.open('Contacts', c); await ems.press('Archive'); await stored_wait(ems, 'Contacts', c, { Active: 'off' });
    await ems.openList('Contacts', 'Contacts'); await ems.expectNotListed(who);
    await ems.openList('Contacts', 'Archived'); await ems.expectListed(who);
    await ems.open('Contacts', c, 'Archived'); await ems.press('Unarchive'); await stored_wait(ems, 'Contacts', c, { Active: 'on' });
    await ems.openList('Contacts', 'Contacts'); await ems.expectListed(who);
    await ems.open('Contacts', c); await ems.expectCannotDelete();
  });
  await stored.until('Contacts', c, { Active: 'on' });
});

flow('MASTER-11', async (w) => {
  const { ems, name, as, also } = w; const desk = name('desk'), who = name('customer');
  const a = await product(w, desk, { Cost: 11 }); const c = await ems.create('Contacts', { Name: who, Country: 'Malaysia' }, 'Contacts');
  await as('Member', async () => {
    await ems.openList('Products', 'List'); await ems.expectCannotAdd(); await ems.expectListed(desk);
    await ems.open('Products', a.id); await ems.expectShown({ Name: desk, 'Sales Price': 20 }); await ems.expectHidden('Cost'); await ems.expectReadOnly('Name', 'Sales Price'); await ems.expectNoButtons('Archive', 'Compute Cost from Bill');
    await ems.open('Product Variants', a.variant); await ems.expectHidden('Cost'); await ems.expectNoButtons('Archive', 'Replenish');
    await ems.openList('Contacts', 'Contacts'); await ems.expectCannotAdd(); await ems.expectListed(who);
    await ems.open('Contacts', c); await ems.expectReadOnly('Name', 'Street'); await ems.expectNoButtons('Archive', 'Merge Contacts');
    await also('Member: the other master data stays closed', async () => { for (const s of ['Pricelists', 'Countries', 'Units & Packagings', 'Product Categories']) await ems.expectNoAccess(s); });
  });
});

flow('MASTER-12', async (w) => {
  const { ems, stored, name, as } = w; const desk = name('desk'), code = digits(13); const a = await product(w, desk);
  await as('Inventory Administrator', async () => {
    await ems.openList('Products', 'List'); await ems.expectCannotAdd(); await ems.openList('Units & Packagings'); await ems.expectCannotAdd();
    await ems.create('Product Tags', { Name: name('fragile') });
    const b = await ems.create('Packaging Barcodes', { Barcode: code, Product: desk, Unit: 'Units' });
    await ems.expectSaved('Packaging Barcodes', b, { Barcode: code });
  });
  await as('Product Manager', async () => {
    await ems.open('Product Variants', a.variant); await ems.fill({ Barcode: code }); await ems.expectRefused(/packaging already uses the barcode/i, ems.clickSave);
  });
  await stored.until('Product Variants', a.variant, { Barcode: '' }, 10_000);
});

flow('MASTER-13', async ({ ems, stored, name, as }) => {
  const zero = name('empty pack'), loose = name('loose dozen'), box = name('box'); let id = '';
  await as('Product Manager', async () => {
    await ems.openNew('Units & Packagings'); await ems.fill({ 'Unit Name': zero, 'Reference Unit': 'Units', Contains: 0 }); await ems.expectRefused(/conversion ratio for a unit of measure cannot be 0/i);
    await ems.openNew('Units & Packagings'); await ems.fill({ 'Unit Name': loose, Contains: 12 }); await ems.expectRefused(/Reference unit of measure is missing/i);
    id = await ems.create('Units & Packagings', { 'Unit Name': box, 'Reference Unit': 'Units', Contains: 12 });
    await ems.expectSaved('Units & Packagings', id, { Contains: 12, 'Reference Unit': 'Units' });
    await ems.expectReadOnly('Contains', 'Reference Unit');
  });
  for (const n of [zero, loose]) expect(await stored.find('Units & Packagings', n)).toHaveLength(0);
});

flow('MASTER-14', async (w) => {
  const { ems, stored, name, as } = w; const desk = name('desk'), who = name('walk-in'); const a = await product(w, desk);
  let c = '';
  await as('POS Cashier', async () => {
    c = await ems.create('Contacts', { Name: who, Country: 'Malaysia' }, 'Contacts'); await ems.expectSaved('Contacts', c, { Name: who });
    await ems.openList('Products', 'List'); await ems.expectCannotAdd();
    await ems.open('Products', a.id); await ems.expectReadOnly('Name', 'Sales Price'); await ems.expectNoButtons('Archive');
  });
  await as('Accounting Read-only', async () => {
    for (const [s, v] of [['Contacts', 'Contacts'], ['Products', 'List'], ['States', 'States']]) { await ems.openList(s, v); await ems.expectCannotAdd(); }
    await ems.open('Contacts', c); await ems.expectReadOnly('Name'); await ems.expectNoButtons('Archive', 'Merge Contacts');
  });
  await as('CEO', async () => {
    for (const [s, v] of [['Contacts', 'Contacts'], ['Products', 'List']]) { await ems.openList(s, v); await ems.expectCannotAdd(); }
    await ems.open('Products', a.id); await ems.expectReadOnly('Name', 'Sales Price'); await ems.expectNoButtons('Archive');
  });
  await stored.until('Contacts', c, { Name: who });
});

const MODULES = ['CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Manufacturing', 'Repairs', 'Maintenance', 'Fleet', 'Invoicing', 'Expenses', 'Employees', 'Time Off', 'Recruitment', 'Project', 'Contacts'];
/** The frame of the Operation Deck plug-in: the one that has the Home Menu button. */
async function deck(ems: World['ems']) {
  let found: any = null;
  await expect.poll(async () => { for (const f of ems.page.frames()) if (await f.getByTitle('Home Menu').count().catch(() => 0)) { found = f; return true; } return false; }, { message: 'the Operation Deck has drawn its menu bar', timeout: 60_000 }).toBe(true);
  return found as import('@playwright/test').Frame;
}
async function tiles(ems: World['ems']) {
  const f = await deck(ems); await f.getByTitle('Home Menu').click();
  await expect(f.getByRole('button', { name: 'Contacts', exact: true }).last()).toBeVisible({ timeout: 30_000 });
  const out: string[] = [];
  for (const m of MODULES) if (await f.getByRole('button', { name: m, exact: true }).count()) out.push(m);
  return out;
}

flow('MASTER-15', async ({ ems, as, also }) => {
  const may: Record<string, string[]> = { 'Sales Manager': ['CRM', 'Sales', 'Contacts'], 'Product Manager': ['Point of Sale', 'Contacts'], Member: ['Contacts'] };
  const got: Record<string, string[]> = {};
  for (const role of Object.keys(may)) await as(role, async () => {
    await ems.openList('Operation Deck', 'Contacts'); got[role] = await tiles(ems);
    const info = await api(ems.page.request, 'Worksheet/GetWorksheetInfo', { worksheetId: screen('Operation Deck').id, getViews: true, appId: APP });
    console.log(`DECK ${role}: server gives views ${JSON.stringify((info?.views || []).map((v: any) => v.name))}; tiles ${JSON.stringify(got[role])}`);
    await ems.page.screenshot({ path: `test-results/master-deck-${role.replace(/ /g, '-')}.png` });
    if (role === 'Sales Manager') await ems.expectInMenu('Settings'); else await ems.expectNotInMenu('Settings');
    if (role === 'Product Manager') await also('Product Manager: the Point of Sale page opens without "Access denied"', async () => {
      const f = await deck(ems); await f.getByRole('button', { name: 'Point of Sale', exact: true }).last().click();
      await expect(f.getByPlaceholder('Search...'), 'the page has drawn its search box').toBeVisible(); await ems.settled();
      for (const x of ems.page.frames()) await expect(x.getByText(/access denied/i), 'no "Access denied"').toHaveCount(0);
    });
  });
  expect(got, 'the tiles of each role').toEqual(may);
});
