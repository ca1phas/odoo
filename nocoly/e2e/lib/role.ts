import { expect, Page } from '@playwright/test';
import { APP, esc } from './data';
import { activeRole } from './admin';

/** The button at the foot of the menu; while a role is active, the name of the role stands there instead. */
const foot = (page: Page) => page.getByText('Select Role', { exact: true }).first();

async function home(page: Page) { await page.goto(`/app/${APP}`, { waitUntil: 'domcontentloaded' }); }

/** Acts as a role through HAP's role debug, and proves on screen and with the server that it is active. */
export async function enterRole(page: Page, role: string) {
  await home(page);
  await expect(foot(page), 'no role may be active before a test').toBeVisible({ timeout: 45_000 });
  await foot(page).click();
  const list = page.getByRole('dialog');
  await list.getByRole('listitem').filter({ hasText: new RegExp(`^\\s*${esc(role)}\\s*$`) }).click();
  await expect(list).toBeHidden();
  await expect(foot(page)).toBeHidden();
  await expectRole(page, role);
}
export async function expectRole(page: Page, role: string) {
  await expect(page.getByText(role, { exact: true }).last(), `the role "${role}" stands at the foot of the menu`).toBeVisible();
  await expect.poll(() => activeRole(page.request), { message: 'the role the server uses' }).toBe(role);
}
/** Leaves role debug with the call that the cross beside the role's name makes, and proves with the server that it is off. Then the page is emptied: what the role had on screen cannot be used with admin rights. */
export async function leaveRole(page: Page) {
  const r = await page.request.post('/wwwapi/AppManagement/SetDebugRoles', { data: { appId: APP, roleIds: [] } }); expect(r.ok(), 'HAP accepts that role debug ends').toBe(true);
  await expect.poll(() => activeRole(page.request), { message: 'role debug is off' }).toBe('');
  await page.goto('about:blank');
}
