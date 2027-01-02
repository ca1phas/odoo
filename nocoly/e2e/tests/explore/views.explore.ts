// Opens records from the lists of their views, and looks for the buttons that show in some views only. Writes nothing.
import { test } from '@playwright/test';
import { screen } from '../../lib/data';
import { Ems } from '../../lib/ems';
import { enterRole, leaveRole } from '../../lib/role';
import { Stored } from '../../lib/admin';

const look = (title: string, role: string, run: (ems: Ems, seen: Stored) => Promise<void>) => test(title, async ({ page }) => { await enterRole(page, role); try { await run(new Ems(page, '-'), new Stored(page.request, false)); } finally { await leaveRole(page); } });
const timed = async (what: string, act: () => Promise<unknown>) => { const t = Date.now(); const out = await act().catch(e => 'ERROR ' + String(e.message).slice(0, 300)); console.log(what, Date.now() - t, 'ms', out ?? ''); };

look('an order, opened twice', 'Sales Manager', async (ems, seen) => {
  const o = (await seen.find('Orders', 'SMOKE-TEST', ['Status'])).find(r => r.Status === 'Sales Order')!;
  for (const view of screen('Orders').views) { const a = await (ems as any).ask(screen('Orders'), o.rowId, view.id); console.log(view.name, 'resultCode', a.d?.resultCode, 'allowEdit', a.d?.allowEdit, 'isViewData', a.d?.isViewData, a.d?.titleName); }
  await timed('open', () => ems.open('Orders', o.rowId)); console.log((await ems.buttons()).join(' | '), '·', await ems.value('Status'));
  console.log('close icons', JSON.stringify(await ems.page.getByRole('dialog').last().locator('.icon-close, .hap-modal-close').evaluateAll(es => es.map(e => [e.className, (e.parentElement as any)?.className, Math.round(e.getBoundingClientRect().x), Math.round(e.getBoundingClientRect().y)]))));
  await timed('again', () => ems.open('Orders', o.rowId)); console.log((await ems.buttons()).join(' | ')); await timed('expectButtons', () => ems.expectButtons('Cancel', 'Send')); await timed('expectNoButtons', () => ems.expectNoButtons('Confirm'));
  await ems.page.screenshot({ path: 'test-results/views-order.png' });
});
look('a till order that is not paid', 'POS Cashier', async (ems, seen) => {
  const all = await seen.find('POS Orders', '', ['Status', 'Total']), o = all.find(r => r.Status === 'New' && parseFloat(r.Total) > 0) || all.find(r => r.Status === 'New') || all[0]; console.log(JSON.stringify(o));
  await timed('open', () => ems.open('POS Orders', o.rowId)); console.log((await ems.buttons()).join(' | '));
  await timed('where', () => ems.expectButtons('Register Payment', 'Validate Order')); await timed('not', () => ems.expectNoButtons('Deliver & Post Inventory')); await ems.page.screenshot({ path: 'test-results/views-pos.png' });
});
look('a lead on the board', 'Sales Manager', async (ems, seen) => {
  const o = (await seen.find('Leads', 'CRM-TEST'))[0] || (await seen.find('Leads', ''))[0]; console.log(JSON.stringify(o)); if (!o) return;
  await timed('open', () => ems.open('Leads', o.rowId)); console.log((ems as any).through.get(o.rowId), (await ems.buttons()).join(' | ')); await timed('again', () => ems.open('Leads', o.rowId)); await ems.page.screenshot({ path: 'test-results/views-lead.png' });
});
look('titles that are no plain text', 'Inventory Administrator', async (ems, seen) => {
  for (const s of ['Stock', 'Products', 'Product Variants', 'Contacts', 'Stock Moves', 'Reordering Rules']) { try { const o = (await seen.find(s, ''))[0]; if (!o) { console.log(s, 'no record'); continue; } await timed(`open ${s}`, () => ems.open(s, o.rowId)); } catch (e: any) { console.log(s, 'ERROR', e.message.slice(0, 200)); } }
});
look('screens that a cashier may not open', 'POS Cashier', async ems => { for (const s of ['Employees', 'Invoices', 'Leads', 'Purchase Orders']) await timed(`no access to ${s}`, () => ems.expectNoAccess(s)); });
look('the board itself', 'Sales Manager', async (ems, seen) => {
  const o = (await seen.find('Leads', 'CRM-TEST', ['Opportunity']))[0]; console.log(o.Opportunity); await ems.openList('Leads', 'My Pipeline'); await ems.page.screenshot({ path: 'test-results/views-board1.png' });
  await ems.search(o.Opportunity); await ems.page.screenshot({ path: 'test-results/views-board2.png' });
});
look('menus fold up and the record stays open', 'Sales Manager', async (ems, seen) => {
  const o = (await seen.find('Orders', 'SMOKE-TEST', ['Status'])).find(r => r.Status === 'Sales Order')!; await ems.open('Orders', o.rowId); const n = () => ems.page.getByRole('dialog').filter({ visible: true }).count();
  console.log('windows', await n(), 'menu', (await ems.recordMenuItems()).join(' | '), 'windows', await n()); await (ems as any).find('Cancel'); await ems.closeMenu(); console.log('after a group', await n());
});
