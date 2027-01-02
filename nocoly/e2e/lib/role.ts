import { expect, Page } from '@playwright/test';
import { APP, esc, roles } from './data';
import { activeRole } from './admin';

/** The button at the foot of the menu; while a role is active, the name of the role stands there instead. */
const foot = (page: Page) => page.getByText('Select Role', { exact: true }).first();
/** What HAP itself does when a role is picked from its list, or left by the cross beside its name. */
async function debug(page: Page, roleIds: string[]) { const r = await page.request.post('/wwwapi/AppManagement/SetDebugRoles', { data: { appId: APP, roleIds } }); expect(r.ok(), 'HAP accepts the change of role').toBe(true); }
/** HAP keeps worksheets (their fields, views and rights) in the browser. Without this the next role could be shown what the one before it, or the administrator, may see. */
async function forget(page: Page) {
  await page.goto('about:blank'); const c = await page.context().newCDPSession(page);
  await c.send('Storage.clearDataForOrigin', { origin: new URL(process.env.EMS_URL || 'https://www.nocoly.com').origin, storageTypes: 'indexeddb,cache_storage' }); await c.detach();
}

/** Acts as a role through HAP's role debug, and proves on screen and with the server that it is active. */
export async function enterRole(page: Page, role: string) {
  const r = roles.find(x => x.name === role); if (!r) throw new Error(`EMS has no role "${role}"`);
  expect(await activeRole(page.request), 'no role may be active before a test').toBe('');
  await forget(page); await debug(page, [r.id]); await page.goto(`/app/${APP}`, { waitUntil: 'domcontentloaded' }); await expectRole(page, role);
}
export async function expectRole(page: Page, role: string) {
  await expect(page.getByText(role, { exact: true }).last(), `the role "${role}" stands at the foot of the menu`).toBeVisible({ timeout: 45_000 }); await expect(foot(page)).toBeHidden();
  await expect.poll(() => activeRole(page.request), { message: 'the role the server uses' }).toBe(role);
}
/** Leaves role debug and proves with the server that it is off. Then the page is emptied: what the role had on screen cannot be used with admin rights. */
export async function leaveRole(page: Page) {
  await debug(page, []); await expect.poll(() => activeRole(page.request), { message: 'role debug is off' }).toBe(''); await forget(page);
}
/** The same by hand, as a person does it: the list of roles at the foot of the menu, and the cross beside the name. */
export async function byHand(page: Page, role: string) {
  await page.goto(`/app/${APP}`, { waitUntil: 'domcontentloaded' }); await expect(foot(page)).toBeVisible({ timeout: 45_000 }); await foot(page).click();
  const list = page.getByRole('dialog'); await list.getByRole('listitem').filter({ hasText: new RegExp(`^\\s*${esc(role)}\\s*$`) }).click(); await expect(list).toBeHidden(); await expectRole(page, role);
}
