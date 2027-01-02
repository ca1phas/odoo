import { expect, flows, World } from '../../lib/test';
const { flow } = flows(__filename);

/** The company's own journal with this prefix (set up before the tests; never changed). */
async function journal({ stored }: World, prefix: string) {
  const hit = (await stored.find('Journals', prefix, ['Journal Name', 'Sequence Prefix'])).find(r => !/TEST/.test(r['Journal Name']) && r['Sequence Prefix'].startsWith(prefix));
  expect(hit, `a journal of the company with prefix ${prefix}`).toBeTruthy(); return hit!['Journal Name'];
}
const sum = (rows: Record<string, string>[], k: string) => Math.round(rows.reduce((s, r) => s + (parseFloat((r[k] || '0').replace(/[^\d.-]/g, '')) || 0), 0) * 100) / 100;
const money = (v: string) => parseFloat(v.replace(/[^\d.-]/g, ''));

async function contact({ ems, stored, name }: World, word: string) {
  const n = name(word), id = await ems.create('Contacts', { Name: n, Country: 'Malaysia' }, 'Contacts'); await stored.until('Contacts', id, { Name: n }); return n;
}
type Line = Record<string, string | number>;
/** Fills a new document on the open screen and saves it. */
async function draft({ ems, day }: World, head: Record<string, string>, lines: Line[], view = 'Invoices') {
  await ems.openNew('Invoices', view); await ems.fill({ 'Invoice Date': day(0), ...head });
  for (const { Taxes, ...l } of lines) {
    await ems.addRow('Lines', l); if (!Taxes) continue;
    await ems.openRow('Lines', await ems.rowsShown('Lines')); await ems.set('Taxes', String(Taxes), 'Invoice Lines');
    await ems.page.keyboard.press('Tab'); await ems.settled(); await ems.closeRow();      // closing the window at once drops the choice
  }
  return ems.submit();
}
/** Set-up by the admin: a posted customer invoice. */
async function posted(w: World, word: string, lines: Line[]) {
  const buyer = await contact(w, word), id = await draft(w, { Type: 'Customer Invoice', 'Customer / Vendor': buyer }, lines);
  await w.ems.open('Invoices', id); await w.ems.press('Confirm'); await w.stored.until('Invoices', id, { Status: 'Posted', Number: /\/\d{5}$/ });
  const r = (await w.stored.get('Invoices', id, ['Number', 'Total']))!; return { id, buyer, number: r.Number, total: money(r.Total) };
}
const items = (w: World, id: string, n: number) => w.stored.untilRelated('Invoices', id, 'Items', n, ['Account', 'Debit', 'Credit', 'Due Date']);

flow('FINANCE-01', async (w) => {
  const { ems, stored, day, as, also } = w, buyer = await contact(w, 'customer');
  const id = await as('Invoicing', () => draft(w, { Type: 'Customer Invoice', 'Customer / Vendor': buyer, 'Payment Terms': '30 Days' }, [{ Label: 'Service work', Quantity: 2, 'Unit Price': 500, Taxes: '10% G' }]));
  console.log('saved line', JSON.stringify(await stored.untilRelated('Invoices', id, 'Lines', 1, ['Label', 'Quantity', 'Unit Price', 'Taxes', 'Subtotal', 'Total', 'Account'])));
  await as('Invoicing', async () => {
    await ems.expectSaved('Invoices', id, { Status: 'Draft', 'Untaxed Amount': 1000, Tax: 100, Total: 1100 });
    await ems.press('Confirm'); await ems.expectSaved('Invoices', id, { Status: 'Posted', Number: /\/\d{5}$/, 'Payment Status': 'Not Paid', 'Amount Due': 1100 });
    // the form shows Payment Terms instead of the Due Date (as Odoo does), so the date is read from the record below
    await also('a posted invoice is closed for editing', () => ems.expectReadOnly('Customer / Vendor', 'Invoice Date'));
  });
  await stored.until('Invoices', id, { 'Due Date': day(30) });
  await stored.untilRelated('Invoices', id, 'Items', 3);
  const j = await items(w, id, 3); console.log('items', JSON.stringify(j));
  expect([sum(j, 'Debit'), sum(j, 'Credit')]).toEqual([1100, 1100]);
  expect(j.map(r => money(r.Credit || '0')).filter(Boolean).sort((a, b) => a - b)).toEqual([100, 1000]);
});

flow('FINANCE-02', async (w) => {
  const { ems, stored, as } = w, inv = await posted(w, 'customer', [{ Label: 'Work', Quantity: 5, 'Unit Price': 108 }]);
  await as('Invoicing', async () => {
    await ems.open('Invoices', inv.id); await ems.press('Pay', { fill: { 'Payment Amount': 200 } });
    await ems.expectSaved('Invoices', inv.id, { 'Payment Status': 'Partially Paid', 'Amount Paid': 200, 'Amount Due': 340 });
    await ems.press('Pay'); await ems.expectSaved('Invoices', inv.id, { 'Payment Status': 'Paid', 'Amount Paid': 540, 'Amount Due': 0 });
    await ems.expectNoButtons('Pay');
  });
  await stored.untilRelated('Invoices', inv.id, 'Payments', 2);
});

flow('FINANCE-03', async (w) => {
  const { ems, stored, name, day, as } = w, vendor = await contact(w, 'vendor');
  const id = await as('Accountant', async () => {
    await ems.openNew('Invoices', 'Bills'); await ems.fill({ Type: 'Vendor Bill', 'Customer / Vendor': vendor, 'Customer Reference': name('ref') });
    await ems.addRow('Lines', { Label: 'Paper', Quantity: 10, 'Unit Price': 20 });
    await ems.expectRefused(/date/i);
    await ems.closeErrors(); await ems.set('Invoice Date', day(0)); const id = await ems.submit();
    await ems.expectSaved('Invoices', id, { Status: 'Draft', Total: 200 });
    await ems.press('Confirm'); await ems.expectSaved('Invoices', id, { Status: 'Posted', Number: /\/\d{5}$/, 'Amount Due': 200 });
    return id;
  });
  const j = await items(w, id, 2); console.log('items', JSON.stringify(j));
  expect([sum(j, 'Debit'), sum(j, 'Credit')]).toEqual([200, 200]);
  expect(j.find(r => money(r.Credit || '0') === 200)?.Account, 'the credit is on the payable account').toMatch(/payable/i);
});

flow('FINANCE-04', async (w) => {
  const { ems, stored, name, as } = w, vendor = await contact(w, 'vendor'), ref = name('PS-1001');
  const head = { Type: 'Vendor Bill', 'Customer / Vendor': vendor, 'Customer Reference': ref }, line = [{ Label: 'Paper', Quantity: 1, 'Unit Price': 77 }];
  const first = await draft(w, head, line, 'Bills');
  const second = await as('Accountant', async () => { const id = await draft(w, head, line, 'Bills'); await stored_wait(); return id; });
  async function stored_wait() { await ems.settled(); }
  await stored.untilRelated('Invoices', second, 'Possible duplicates', 1);
  expect((await stored.related('Invoices', second, 'Possible duplicates'))[0].rowId).toBe(first);
  await as('Accountant', async () => { await ems.open('Invoices', second); await expect(ems.page.getByText(/duplicate/i).filter({ visible: true }).first(), 'a notice about the duplicate is on the form').toBeVisible(); await ems.expectButtons('Confirm'); });
});

flow('FINANCE-05', async (w) => {
  const { ems, stored, as } = w, inv = await posted(w, 'customer', [{ Label: 'Advice hours', Quantity: 5, 'Unit Price': 108 }]);
  let note = '';
  await as('Invoicing', async () => {
    await ems.open('Invoices', inv.id); await ems.press('Credit Note', { fill: { 'Reason displayed on Credit Note': 'Too many hours' } });
    await expect.poll(async () => (await ems.settled(), ems.writes.length)).toBeGreaterThan(0);
  });
  await stored.untilRelated('Invoices', inv.id, 'Credit Notes', 1);
  note = (await stored.related('Invoices', inv.id, 'Credit Notes'))[0].rowId;
  await stored.until('Invoices', note, { Type: 'Customer Credit Note', Status: 'Draft', Total: 540 });
  await as('Invoicing', async () => {
    await ems.open('Invoices', note); await ems.editRow('Lines', 1, { Quantity: 2 });
    await ems.save();
    await ems.expectSaved('Invoices', note, { Total: 216 });
    await ems.press('Confirm'); await ems.expectSaved('Invoices', note, { Status: 'Posted' });
    await ems.expectSaved('Invoices', inv.id, { 'Amount Due': 324, 'Payment Status': 'Partially Paid' });
  });
});

flow('FINANCE-06', async (w) => {
  const { ems, as } = w, inv = await posted(w, 'customer', [{ Label: 'Work', Quantity: 1, 'Unit Price': 50 }]);
  await as('Accountant', async () => {
    await ems.open('Invoices', inv.id); await ems.press('Reset to Draft'); await ems.expectSaved('Invoices', inv.id, { Status: 'Draft', Number: inv.number });
    await ems.press('Confirm'); await ems.expectSaved('Invoices', inv.id, { Status: 'Posted', Number: inv.number });
    await ems.press('Reset to Draft'); await ems.expectSaved('Invoices', inv.id, { Status: 'Draft' });
    await ems.press('Cancel'); await ems.expectSaved('Invoices', inv.id, { Status: 'Cancelled', Number: inv.number });
    await ems.expectNoButtons('Confirm', 'Cancel', 'Pay');
  });
});

flow('FINANCE-07', async (w) => {
  const { ems, stored, as } = w, buyer = await contact(w, 'customer'), type = 'Customer Invoice';
  await as('Invoicing', async () => {
    const noBuyer = await draft(w, { Type: type }, [{ Label: 'Work', Quantity: 1, 'Unit Price': 10 }]);
    const noLine = await draft(w, { Type: type, 'Customer / Vendor': buyer }, []);
    const negative = await draft(w, { Type: type, 'Customer / Vendor': buyer }, [{ Label: 'Back', Quantity: 1, 'Unit Price': -50 }]);
    for (const id of [noBuyer, noLine, negative]) { await ems.open('Invoices', id); await ems.press('Confirm'); }
    (w as any).ids = [noBuyer, noLine, negative];
  });
  const why = [/Customer/, /post nothing|line/i, /negative/i];
  for (const [i, id] of ((w as any).ids as string[]).entries()) {
    await expect.poll(async () => (await stored.get('Invoices', id, ['Why it was not confirmed']))!['Why it was not confirmed'], { message: `draft ${i + 1}: the reason`, timeout: 90_000 }).toMatch(why[i]);
    await stored.until('Invoices', id, { Status: 'Draft', Number: /^(Draft)?$/ });
  }
});

flow('FINANCE-08', async (w) => {
  const { ems, day, as, also } = w, buyer = await contact(w, 'customer');
  await as('Invoicing', async () => {
    await ems.openNew('Invoices', 'Invoices'); await ems.fill({ Type: 'Customer Invoice', 'Customer / Vendor': buyer, 'Invoice Date': day(0), 'Due Date': day(-1) });
    await ems.expectRefused(/due date cannot be before the invoice date/i); await ems.closeErrors();
    await ems.set('Due Date', day(0));
    await ems.addRow('Lines', { Label: 'Gift', Quantity: 1, 'Unit Price': 10 }); await ems.editRow('Lines', 1, { 'Discount (%)': 150 });
    await also('a discount above 100 is refused', () => ems.expectRefused(/correct|100/i));
    await ems.closeErrors(); await ems.editRow('Lines', 1, { 'Discount (%)': 100 });
    const full = await ems.submit(); await ems.expectSaved('Invoices', full, { Total: 0 });
    const id = await draft(w, { Type: 'Customer Invoice', 'Customer / Vendor': buyer }, [{ Label: 'Nothing', Quantity: 0, 'Unit Price': 10 }]);
    await ems.expectSaved('Invoices', id, { Total: 0 }); await ems.press('Confirm'); await ems.expectSaved('Invoices', id, { Status: 'Posted', 'Amount Due': 0 });
    console.log('zero invoice, Payment Status:', await ems.value('Payment Status'));
    await also('an invoice of 0.00 has nothing left to pay and reads Paid', async () => { await ems.value('Payment Status'); await ems.field('Payment Status').scrollIntoViewIfNeeded(); await ems.expectShown({ 'Payment Status': 'Paid' }); });      // in sight for the picture
  });
});

flow('FINANCE-09', async (w) => {
  const { ems, stored, name, day, as } = w, cents = (Date.now() % 900) / 100, price = Math.round((1731 + cents) * 100) / 100;
  const inv = await posted(w, 'customer', [{ Label: 'Work', Quantity: 1, 'Unit Price': price }]);
  const label = `${name('receipt')} ${inv.number}`, bank = await journal(w, 'BNK1');
  const t = await as('Accountant', () => ems.create('Bank Transactions', { Journal: bank, Date: day(0), Label: label, Amount: price, Partner: inv.buyer }));
  const lines = await stored.untilRelated('Bank Transactions', t, 'Bank Reconciliation Lines', 1, ['Document', 'Amount'], 90_000);
  expect(lines[0].Document, 'the proposal is the invoice of this run').toContain(inv.number);
  await as('Accountant', async () => {
    await ems.open('Bank Transactions', t); await ems.press('Validate'); await ems.expectSaved('Bank Transactions', t, { 'Is Reconciled': 'on', 'Residual Amount': 0 });
    await ems.expectSaved('Invoices', inv.id, { 'Payment Status': 'Paid', 'Amount Due': 0 });
  });
});

flow('FINANCE-10', async (w) => {
  const { ems, stored, day, as } = w, misc = await journal(w, 'MISC');
  await as('Accountant', async () => {
    await ems.openNew('Invoices', 'Journal Entries'); await ems.fill({ Type: 'Journal Entry', 'Accounting Date': day(0), Journal: misc });
    await ems.addRow('Items', { Account: '510000 Trade Income', Debit: 100 }); await ems.addRow('Items', { Account: '610300 Purchases', Credit: 90 });
    const id = await ems.submit(); await ems.open('Invoices', id); await ems.press('Confirm');
    await expect.poll(async () => (await ems.settled(), 1)).toBe(1); (w as any).id = id;
  });
  const id = (w as any).id as string;
  await expect.poll(async () => (await stored.get('Invoices', id, ['Why it was not confirmed']))!['Why it was not confirmed'], { timeout: 90_000 }).toMatch(/balanced/i);
  await stored.until('Invoices', id, { Status: 'Draft' });
  /** Tries to set the credit of the second item to 100; false when the line's window offers no box to type in. */
  const correct = async () => {
    await ems.open('Invoices', id); await ems.tab('Journal Items'); await ems.openRow('Items', 2);
    const box = ems.field('Credit', 'Journal Items'); await box.locator('.customFormControlBox').first().click({ timeout: 5_000 }).catch(() => {});
    const can = (await box.locator('input').count()) > 0; if (can) await ems.set('Credit', 100, 'Journal Items'); await ems.closeRow(); return can;
  };
  const byRole = await as('Accountant', async () => {
    const can = await correct(); if (can) { await ems.save(); await ems.press('Confirm'); await ems.expectSaved('Invoices', id, { Status: 'Posted' }); } return can;
  });
  if (!byRole) console.log('the line of the draft entry can be typed by the admin:', await correct());
  expect(byRole, 'the Accountant can correct a line of the draft entry').toBe(true);
});

flow('FINANCE-11', async (w) => {
  const { ems, stored, name, as } = w, code = '9' + String(Date.now()).slice(-5), acc = name('account');
  await as('Accounting Administrator', async () => {
    const id = await ems.create('Chart of Accounts', { Code: code, 'Account Name': acc, Type: 'Current Assets' }); await ems.expectSaved('Chart of Accounts', id, { Code: code, 'Account Name': acc });
    const wrong: [string, Record<string, string | boolean>, RegExp][] = [
      ['the same code again', { Code: code, Type: 'Current Assets' }, /already|duplicat/i],
      ['a code with a slash', { Code: code.slice(0, 4) + '/0', Type: 'Current Liabilities' }, /alphanumeric/i],
      ['receivable without reconciliation', { Code: '8' + code.slice(1), Type: 'Receivable', 'Payment Reconciliation': false }, /receivable\/payable account that is not reconcilable/i]];
    for (const [what, v, why] of wrong) await w.also(`refused: ${what}`, async () => {
      await ems.openNew('Chart of Accounts'); await ems.fill({ 'Account Name': name(what), ...v }); await ems.expectRefused(why);
    });
  });
  expect((await stored.find('Chart of Accounts', name(''), ['Code', 'Account Name'])).map(r => r['Account Name'])).toEqual([acc]);
});

const FINANCE_LISTS = ['Invoices', 'Payments', 'Bank Transactions', 'Bank Statements', 'Chart of Accounts', 'Journals', 'Taxes', 'Payment Terms'];
flow('FINANCE-12', async (w) => {
  const { ems, stored, as, also } = w, buyer = await contact(w, 'customer');
  const id = await draft(w, { Type: 'Customer Invoice', 'Customer / Vendor': buyer }, [{ Label: 'Work', Quantity: 1, 'Unit Price': 30 }]);
  await as('Accounting Read-only', async () => {
    for (const s of FINANCE_LISTS) await also(`${s}: open, no New`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
    await ems.open('Invoices', id); await ems.expectShown({ 'Customer / Vendor': buyer, Total: 30 });
    await also('no buttons that change the invoice', () => ems.expectNoButtons('Confirm', 'Cancel', 'Pay', 'Reset to Draft', 'Credit Note'));
    await also('no Delete', () => ems.expectCannotDelete());
    await also('fields are closed', () => ems.expectReadOnly('Customer / Vendor'));
  });
  await stored.until('Invoices', id, { Status: 'Draft' });
});

flow('FINANCE-13', async ({ ems, as, also }) => {
  await as('Invoicing', async () => {
    await ems.openList('Invoices'); await ems.expectCanAdd(); await also('Journal Items is not in the menu', () => ems.expectNotInMenu('Journal Items'));
    for (const s of ['Chart of Accounts', 'Journals', 'Taxes', 'Payment Terms', 'Bank Transactions', 'Bank Statements']) await also(`${s}: no New`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
    await also('Journal Items cannot be opened', () => ems.expectNoAccess('Journal Items'));
  });
});

flow('FINANCE-14', async (w) => {
  const { ems, as, also } = w, inv = await posted(w, 'customer', [{ Label: 'Work', Quantity: 1, 'Unit Price': 40 }]);
  await as('Accountant', async () => {
    for (const s of ['Chart of Accounts', 'Taxes', 'Payment Terms', 'Fiscal Positions', 'Currencies']) await also(`${s}: no New`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
    await also('Journals: New is offered', async () => { await ems.openList('Journals'); await ems.expectCanAdd(); });
    await ems.open('Invoices', inv.id); await also('no Delete on a posted invoice', () => ems.expectCannotDelete());
  });
});

flow('FINANCE-15', async (w) => {
  const { ems, as, also } = w, inv = await posted(w, 'customer', [{ Label: 'Work', Quantity: 1, 'Unit Price': 60 }]);
  for (const role of ['Sales Manager', 'CEO']) await as(role, async () => {
    await ems.open('Invoices', inv.id); await ems.expectShown({ Number: inv.number, Total: 60 });
    await also(`${role}: no buttons that change the invoice`, () => ems.expectNoButtons('Confirm', 'Cancel', 'Pay', 'Reset to Draft', 'Credit Note'));
    await also(`${role}: no New invoice`, async () => { await ems.openList('Invoices'); await ems.expectCannotAdd(); });
  });
  await as('Fleet Manager', async () => {
    await ems.openList('Vehicles'); await ems.expectNotInMenu('Invoices', 'Payments', 'Chart of Accounts', 'Bank Transactions');
    for (const s of ['Invoices', 'Bank Transactions']) await also(`${s} cannot be opened`, () => ems.expectNoAccess(s));
  });
});

flow('FINANCE-16', async (w) => {
  const { ems, name, day, as } = w;
  const acc = name('analytic'), line = name('cost line');
  await as('Accountant', async () => {
    const a = await ems.create('Analytic Accounts', { 'Analytic Account': acc, Plan: 'Internal' }); await ems.expectSaved('Analytic Accounts', a, { 'Analytic Account': acc });
    await ems.openNew('Analytic Lines'); await ems.fill({ Date: day(0), Description: line, 'Analytic Account': acc, Amount: 0 }); await ems.expectRefused(/amount or a quantity/i); await ems.closeErrors();
    await ems.set('Amount', -25.5); const l = await ems.submit(); await stored_after();
    async function stored_after() { await ems.expectSaved('Analytic Lines', l, { Amount: -25.5 }); await ems.expectSaved('Analytic Accounts', a, { Balance: -25.5 }); }
  });
});
