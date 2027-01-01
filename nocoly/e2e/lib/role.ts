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
/** Leaves role debug by the cross beside the role's name. */
export async function leaveRole(page: Page, role: string) {
  await home(page);
  const name = page.getByText(role, { exact: true }).last();
  await expect(name).toBeVisible({ timeout: 45_000 });
  await name.locator('xpath=..').locator('i, .icon').last().click();          // the cross has no name of its own
  await expect(foot(page)).toBeVisible();
  await expect.poll(() => activeRole(page.request), { message: 'role debug is off' }).toBe('');
}
