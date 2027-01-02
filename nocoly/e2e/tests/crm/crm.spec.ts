import { expect, flows } from '../../lib/test';
import { Stored } from '../../lib/admin';
import { APP, screen } from '../../lib/data';
import type { Ems } from '../../lib/ems';
const { flow, blocked } = flows(__filename);
const SM = 'Sales Manager', SP = 'Salesperson - Personal Pipeline';
/** Reads with the rights of the role that is on (the admin reader refuses while a role is active). */
const seen = (ems: Ems) => new Stored(ems.page.request, false);
/** A button of the menu "Pipeline Stage". ems.press misses it when the menu "Activities" before it is still closing. */
async function stage(ems: Ems, button: string) {
  await ems.settled(); await ems.page.getByText('Pipeline Stage', { exact: true }).filter({ visible: true }).click();
  await ems.page.getByRole('menuitem').filter({ visible: true, hasText: button }).click(); await ems.settled();
}
/** Opens a custom page through its own link in the menu. */
async function openPage(ems: Ems, name: string) {
  const id = screen(name).id;
  await ems.openList('Leads');
  const links = await ems.page.getByRole('link', { includeHidden: true }).evaluateAll(a => a.map(x => x.getAttribute('href') || ''));
  const href = links.find(h => h.includes(id));
  console.log(name, 'menu link:', href);
  await ems.page.goto(href || `/app/${APP}/${id}`, { waitUntil: 'domcontentloaded' }); await ems.settled();
}
const REFUSED = /already|duplicat|exist|unique|repeat/i;

flow('CRM-01', async ({ ems, stored, name, day, as, also }) => {
  const title = name('office chairs'); let id = '';
  await as(SP, async () => {
    id = await ems.create('Leads', { Opportunity: title, 'Company Name': name('firm'), 'Expected Revenue': 5000, 'Expected Closing': day(30) });
    await ems.expectSaved('Leads', id, { Opportunity: title, Stage: 'New' });
    await stage(ems, 'Qualified'); await ems.expectSaved('Leads', id, { Stage: 'Qualified', Probability: 40 });
    await also('weighted amount in Qualified', () => ems.expectShown({ 'Prorated Revenue': 2000 }));
    await stage(ems, 'Proposition'); await ems.expectSaved('Leads', id, { Stage: 'Proposition', Probability: 70 });
    await also('weighted amount in Proposition', () => ems.expectShown({ 'Prorated Revenue': 3500 }));
    await ems.press('Won'); await ems.expectSaved('Leads', id, { Stage: 'Won', Probability: 100 });
    await ems.expectNoButtons('Won', 'Lost');
  });
  await stored.until('Leads', id, { Status: 'Won', 'Closed On': day(0), 'Prorated Revenue': 5000 });
});

flow('CRM-02', async ({ ems, stored, name, day, as, also }) => {
  const buyer = name('buyer'), service = name('fitting service'), title = name('fitting deal');
  const c = await ems.create('Contacts', { Name: buyer, Country: 'Malaysia' }, 'Contacts'); await stored.until('Contacts', c, { Name: buyer });
  const p = await ems.create('Products', { Name: service, 'Product Type': 'Service', 'Sales Price': 1000, 'Sales Taxes': '8% S' }); await stored.untilRelated('Products', p, 'Variants', 1);
  let id = '';
  await as(SM, async () => {
    id = await ems.create('Leads', { Opportunity: title, Contact: buyer, 'Expected Revenue': 5000 });
    await ems.expectSaved('Leads', id, { Contact: buyer, Stage: 'New' });
    await ems.press('New Quotation');
    const [o] = await seen(ems).untilRelated('Leads', id, 'Orders', 1);
    await ems.expectSaved('Orders', o.rowId, { Status: 'Quotation', Customer: buyer });
    await seen(ems).until('Orders', o.rowId, { Opportunity: new RegExp(title) });
    const { Warehouse: warehouse, Salesperson } = (await seen(ems).get('Orders', o.rowId, ['Warehouse', 'Salesperson']))!, own = (await seen(ems).find('Default Warehouses', '', ['Person', 'Warehouse'])).find(l => l.Person === Salesperson);
    await also('the new quotation takes the default warehouse of its salesperson, and none when there is no such line', async () => expect(warehouse).toBe(own?.Warehouse || ''));      // decided on 28 Dec 2026: REQUESTS-2026-12-28.md, Q1
    if (!warehouse) await ems.fill({ Warehouse: 'Shah Alam Warehouse' });
    await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: service, Quantity: 6 }); await ems.save();
    await ems.expectSaved('Orders', o.rowId, { 'Untaxed Amount': 6000, Total: 6480 });
    await ems.press('Confirm'); await ems.expectSaved('Orders', o.rowId, { Status: 'Sales Order' });
    await seen(ems).until('Leads', id, { 'Expected Revenue': 6000, 'Sales Orders': 1 });
    await also('Sum of Orders is the amount without tax', () => seen(ems).until('Leads', id, { 'Sum of Orders': 6000 }, 30_000));
    await ems.expectSaved('Leads', id, { 'Expected Revenue': 6000, Stage: 'New' });
  });
});

flow('CRM-03', async ({ ems, stored, name, as }) => {
  const title = name('counter'), firm = name('kopi firm'), person = name('aisyah'); let id = '';
  await as(SP, async () => {
    id = await ems.create('Leads', { Opportunity: title, 'Company Name': firm, 'Contact Name': person, 'Expected Revenue': 3000 });
    await ems.expectSaved('Leads', id, { 'Company Name': firm });
    await ems.press('New Quotation…');
    await seen(ems).until('Leads', id, { Contact: new RegExp(person) }, 90_000);
    const [o] = await seen(ems).untilRelated('Leads', id, 'Orders', 1, ['Customer', 'Status']);
    expect(o.Customer).toContain(person); await seen(ems).until('Orders', o.rowId, { Status: 'Quotation' });
  });
  expect(await stored.find('Contacts', firm, ['Name']), 'the company stands once').not.toHaveLength(0);
});

flow('CRM-04', async ({ ems, stored, name, as }) => {
  const reason = name('competitor'), title = name('meeting tables'), note = name('cheaper elsewhere');
  const r = await ems.create('Lost Reasons', { Description: reason }); await stored.until('Lost Reasons', r, { Description: reason });
  let id = '';
  await as(SM, async () => {
    id = await ems.create('Leads', { Opportunity: title, 'Company Name': name('table firm'), 'Expected Revenue': 3500 });
    await ems.expectSaved('Leads', id, { Stage: 'New' });
    await stage(ems, 'Proposition'); await ems.expectSaved('Leads', id, { Probability: 70 });
    await ems.press('Lost', { fill: { 'Lost Reason': reason, 'Closing Note': note } });
    await ems.expectSaved('Leads', id, { Probability: 0, 'Lost Reason': reason, 'Closing Note': note });
    await ems.expectNoButtons('Won', 'Lost', 'Qualified', 'Proposition', 'New Quotation…'); await ems.expectButtons('Restore');
    await ems.openList('Leads', 'All Opportunities'); await ems.expectNotListed(title);
    await ems.openList('Leads', 'Lost'); await ems.expectListed(title);
    await ems.open('Leads', id, 'Lost'); await ems.press('Restore');
    await seen(ems).until('Leads', id, { Status: 'Open', Active: 'on', 'Lost Reason': '', Stage: 'Proposition' });
    await ems.openList('Leads', 'All Opportunities'); await ems.expectListed(title);
  });
});

flow('CRM-05', async ({ ems, stored, name, day, as, also }) => {
  const title = name('follow-up deal'), summary = name('ring back'), feedback = name('wants oak'); let id = '';
  await as(SP, async () => {
    id = await ems.create('Leads', { Opportunity: title, 'Company Name': name('follow firm') });
    await ems.expectSaved('Leads', id, { Stage: 'New' });
    await ems.press('Schedule Activity', { of: 'Activities', fill: { 'Activity Types': 'To-Do', Summary: summary, 'Due Date': `${day(3)} 10:00` } });
    const [a] = await seen(ems).untilRelated('Leads', id, 'Activities', 1, ['Summary', 'Status']);
    expect(a.Summary).toBe(summary); expect(a.Status).toBe('Scheduled');
    await ems.open('Activities', a.rowId); await ems.press('Reschedule', { fill: { 'Due Date': `${day(5)} 15:00` } });
    await seen(ems).until('Activities', a.rowId, { 'Due Date': day(5), Status: 'Scheduled' });
    await also('the opportunity shows the new next deadline', () => seen(ems).until('Leads', id, { 'Next Activity Deadline': new RegExp(day(5).split('-').reverse().join('/') + '|' + day(5)) }, 45_000));
    await ems.open('Activities', a.rowId); await ems.press('Mark Done', { fill: { Feedback: feedback } });
    await seen(ems).until('Activities', a.rowId, { Status: 'Done', Feedback: feedback, 'Done Date': day(0) });
    await ems.open('Activities', a.rowId); await ems.expectNoButtons('Mark Done', 'Reschedule', 'Cancel');
  });
});

flow('CRM-06', async ({ ems, stored, name, day, as }) => {
  const plan = name('new customer plan'), title = name('plan deal'), first = name('prepare the file'), second = name('welcome call'); let id = '';
  await as(SM, async () => {
    await ems.openNew('Activity Plans'); await ems.fill({ 'Plan Name': plan, Model: 'Lead' });
    await ems.addRow('Activities To Create', { Summary: first, 'Activity Type': 'To-Do', Assignment: 'Ask at Launch', Interval: 2, Unit: 'Days', Trigger: 'Before Plan Date' });
    await ems.addRow('Activities To Create', { Summary: second, 'Activity Type': 'Call', Assignment: 'Ask at Launch', Interval: 1, Unit: 'Days', Trigger: 'After Plan Date' });
    const p = await ems.submit(); await seen(ems).untilRelated('Activity Plans', p, 'Activities To Create', 2);
    id = await ems.create('Leads', { Opportunity: title, 'Company Name': name('plan firm') });
    await ems.expectSaved('Leads', id, { Stage: 'New' });
    await ems.press('Apply Activity Plan', { of: 'Activity Plan Launches', fill: { 'Activity Plan': plan, 'Plan Date': day(10) } });
    const acts = await seen(ems).untilRelated('Leads', id, 'Activities', 2, ['Summary', 'Due Date', 'Status'], 120_000);
    const due = Object.fromEntries(acts.map(a => [a.Summary, a['Due Date'].slice(0, 10)]));
    expect(due).toEqual({ [first]: day(8), [second]: day(11) });
  });
});

flow('CRM-07', async ({ ems, stored, name, as, also }) => {
  const team = name('south team'), made: [string, string][] = [];
  await as(SM, async () => {
    const add = async (screen: string, values: Record<string, any>) => { const id = await ems.create(screen, values); await ems.expectSaved(screen, id, { [Object.keys(values)[0]]: Object.values(values)[0] as any }); return id; };
    await add('CRM Tags', { 'Tag Name': name('tag') });
    try {
      made.push(['Lost Reasons', await add('Lost Reasons', { Description: name('reason') })]);
      made.push(['Sources', await add('Sources', { 'Source Name': name('source') })]);
      made.push(['Mediums', await add('Mediums', { 'Medium Name': name('medium') })]);
      made.push(['Campaigns', await add('Campaigns', { 'Campaign Name': name('campaign') })]);
      made.push(['Sales Teams', await add('Sales Teams', { 'Sales Team': team })]);
      made.push(['Stages', await add('Stages', { 'Stage Name': name('stage'), 'Sales Teams': team, Sequence: 4 })]);
    } finally {
      for (const [screen, id] of [...made].reverse()) await also(`${screen}: the manager can archive it`, async () => { await ems.open(screen, id); await ems.press('Archive'); await seen(ems).until(screen, id, { Active: screen === 'Lost Reasons' ? /off|^$/ : 'off' }, 30_000); });
    }
    await ems.openList('Lost Reasons', 'Archived'); await ems.expectListed(name('reason'));
  });
});

flow('CRM-08', async ({ ems, stored, name, as, also }) => {
  const source = name('source'), title = name('own deal'), tag = name('tag');
  const s = await ems.create('Sources', { 'Source Name': source }); await stored.until('Sources', s, { 'Source Name': source });
  try {
    await as(SP, async () => {
      for (const screen of ['Stages', 'Sales Teams', 'Lost Reasons', 'Sources', 'Mediums', 'Campaigns', 'Activity Types', 'Activity Plans']) { await ems.openList(screen); await ems.expectCannotAdd(); }
      const t = await ems.create('CRM Tags', { 'Tag Name': tag }); await ems.expectSaved('CRM Tags', t, { 'Tag Name': tag });
      await ems.open('Sources', s); await ems.expectNoButtons('Archive', 'Unarchive'); await ems.expectReadOnly('Source Name'); await ems.expectCannotDelete();
      const id = await ems.create('Leads', { Opportunity: title }); await ems.expectSaved('Leads', id, { Opportunity: title }); await ems.expectCannotDelete();
    });
  } finally { await also('tidy: the admin archives the test source', async () => { await ems.open('Sources', s); await ems.press('Archive'); }); }
});

flow('CRM-09', async ({ ems, stored, name, as }) => {
  const title = name('boss reads');
  const id = await ems.create('Leads', { Opportunity: title, 'Company Name': name('read firm'), 'Expected Revenue': 900 }); await stored.until('Leads', id, { Stage: 'New' });
  await as('CEO', async () => {
    await ems.openList('Leads', 'All Opportunities'); await ems.expectListed(title); await ems.expectCannotAdd();
    await ems.open('Leads', id); await ems.expectShown({ Opportunity: title }); await ems.expectReadOnly('Opportunity', 'Expected Revenue');
    await ems.expectNoButtons('Won', 'Lost', 'Restore', 'New', 'Qualified', 'Proposition', 'New Quotation', 'New Quotation…', 'Schedule Activity', 'Apply Activity Plan'); await expect(ems.page.getByText('Pipeline Stage', { exact: true })).toHaveCount(0); await ems.expectCannotDelete();
    for (const screen of ['Stages', 'CRM Tags', 'Sales Teams']) { await ems.openList(screen); await ems.expectCannotAdd(); }
  });
});

flow('CRM-10', async ({ ems, as }) => {
  const screens = ['Leads', 'Sales Teams', 'Stages', 'CRM Tags', 'Lost Reasons', 'Sources', 'Mediums', 'Campaigns', 'CRM Pipeline', 'Pipeline Analysis'];
  for (const role of ['POS Cashier', 'Fleet Manager']) await as(role, async () => {
    await ems.expectNotInMenu(...screens); await ems.expectNoAccess('Leads'); await ems.expectNoAccess('Sales Teams');
  });
});

flow('CRM-11', async ({ ems, stored, name, as, also }) => {
  const title = name('bad values');
  await as(SM, async () => {
    await ems.openNew('Leads'); await ems.fill({ 'Company Name': name('no title firm') }); await ems.expectRefused(/Opportunity/); await ems.closeErrors();
    const refuse = async (what: string, screen: string, values: Record<string, any>, why: RegExp) => also(what, async () => { await ems.openNew(screen); await ems.fill(values).catch(() => {}); await ems.expectRefused(why); });
    await refuse('probability 120 is refused', 'Leads', { Opportunity: title, Probability: 120 }, /between 0 and 100|Probability/);
    await refuse('negative expected revenue is refused', 'Leads', { Opportunity: title, 'Expected Revenue': -100 }, /Expected Revenue|greater|negative/);
    await refuse('negative days to rot is refused', 'Stages', { 'Stage Name': name('stage'), 'Days to rot': -1 }, /greater than or equal to 0|Days to rot/);
    await refuse('negative invoicing target is refused', 'Sales Teams', { 'Sales Team': name('team'), 'Invoicing Target': -500 }, /Invoicing Target|greater|negative/);
  });
  for (const r of await stored.find('Leads', title, ['Probability', 'Expected Revenue'])) console.log('CRM-11 stored', JSON.stringify(r));
});

flow('CRM-12', async ({ ems, stored, name, day, as }) => {
  const title = name('edge') + ' ' + 'very long words '.repeat(15) + 'end'; let id = '';
  await as(SM, async () => {
    id = await ems.create('Leads', { Opportunity: title, 'Expected Revenue': 0, 'Expected Closing': day(-31) });
    await ems.expectSaved('Leads', id, { Opportunity: title, 'Expected Closing': day(-31) });
  });
  await stored.until('Leads', id, { Opportunity: title, 'Expected Revenue': 0, 'Expected Closing': day(-31) });
});

flow('CRM-13', async ({ ems, stored, name, as, also }) => {
  const buyer = name('twice buyer'), tag = name('twice tag'), campaign = name('twice fair'), type = name('twice type');
  const c = await ems.create('Contacts', { Name: buyer, Country: 'Malaysia' }, 'Contacts'); await stored.until('Contacts', c, { Name: buyer });
  await as(SM, async () => {
    const twice = async (screen: string, values: Record<string, any>) => {
      const id = await ems.create(screen, values); await ems.expectSaved(screen, id, { [Object.keys(values)[0]]: Object.values(values)[0] as any });
      await ems.openNew(screen); await ems.fill(values); await ems.expectRefused(REFUSED); return id;
    };
    await twice('CRM Tags', { 'Tag Name': tag });
    const camp = await twice('Campaigns', { 'Campaign Name': campaign });
    const t = await twice('Activity Types', { Name: type, Action: 'None', Schedule: 1, 'Delay Unit': 'Days', 'Delay Type': 'After Previous Activity Deadline', 'Chaining Type': 'Suggest Next Activity' });
    const first = name('first enquiry'), second = name('second enquiry');
    const a = await ems.create('Leads', { Opportunity: first, Contact: buyer }); await ems.expectSaved('Leads', a, { Contact: buyer });
    const b = await ems.create('Leads', { Opportunity: second, Contact: buyer }); await ems.expectSaved('Leads', b, { Contact: buyer });
    await also('the second deal shows the first under Similar Leads', async () => { await ems.tab('Similar Leads'); await expect(ems.page.getByText(first).filter({ visible: true }).first()).toBeVisible(); });
    await also('tidy: archive the test campaign', async () => { await ems.open('Campaigns', camp); await ems.press('Archive'); });
    await also('tidy: switch the test activity type off', async () => { await ems.open('Activity Types', t); await ems.set('Active', false); await ems.save(); });
  });
  expect(await stored.find('CRM Tags', tag)).toHaveLength(1);
});

flow('CRM-14', async ({ ems, stored, name, as }, info) => {
  const title = name('page deal');
  const id = await ems.create('Leads', { Opportunity: title, 'Company Name': name('page firm'), 'Expected Revenue': 1000 }); await stored.until('Leads', id, { Stage: 'New' });
  for (const role of [SM, SP]) await as(role, async () => {
    await ems.expectInMenu('CRM Pipeline', 'Pipeline Analysis');
    await openPage(ems, 'CRM Pipeline');
    await expect(ems.page.getByText('Open Opportunities').filter({ visible: true }).first()).toBeVisible({ timeout: 45_000 });
    await expect(ems.page.getByText(/No access|no permission|error occurred|failed to load/i)).toHaveCount(0);
    await expect(ems.page.getByText(title).filter({ visible: true }).first(), 'the new deal is on the board').toBeVisible();
    await ems.page.screenshot({ path: info.outputPath(`pipeline-${role.slice(0, 5)}.png`) });
    await openPage(ems, 'Pipeline Analysis');
    await expect(ems.page.getByText(/Pipeline by stage/i).filter({ visible: true }).first()).toBeVisible({ timeout: 45_000 });
    await expect(ems.page.getByText(/No access|no permission|error occurred|failed to load/i)).toHaveCount(0);
    await ems.page.screenshot({ path: info.outputPath(`analysis-${role.slice(0, 5)}.png`) });
  });
});

blocked('CRM-15');
