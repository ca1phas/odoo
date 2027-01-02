import { expect, test as setup } from '@playwright/test';
import { APP } from '../../lib/data';
import { activeRole } from '../../lib/admin';

/** Signs in once as the admin and keeps the session. In a Claude cloud session the connection signs in by itself. */
setup('the admin signs in, full admin is active and role debug is offered', async ({ page }) => {
  await page.context().addCookies([{ name: 'i18n_langtag', value: 'en', domain: '.nocoly.com', path: '/' }]);
  const left = await activeRole(page.request).catch(() => '');                       // a run that was killed can leave its role on
  if (left) { console.log(`The role ${left} was still on; switched off.`); await page.request.post('/wwwapi/AppManagement/SetDebugRoles', { data: { appId: APP, roleIds: [] } }); }
  await page.goto(`/app/${APP}`, { waitUntil: 'domcontentloaded' });
  const inside = page.getByText('Select Role', { exact: true }), login = page.getByPlaceholder(/password/i);
  await expect(inside.or(login).first()).toBeVisible({ timeout: 60_000 });
  if (await login.isVisible()) {
    const { EMS_USER, EMS_PASSWORD } = process.env; if (!EMS_USER || !EMS_PASSWORD) throw new Error('Not signed in: put EMS_USER and EMS_PASSWORD into nocoly/e2e/.env');
    await page.getByPlaceholder(/e-?mail|phone|account/i).first().fill(EMS_USER); await login.fill(EMS_PASSWORD); await page.getByRole('button', { name: /log ?in|sign ?in/i }).or(page.getByText(/^(log ?in|sign ?in)$/i)).last().click();
  }
  await expect(inside, 'role debug is offered, and no role is active').toBeVisible({ timeout: 60_000 });
  expect(await activeRole(page.request)).toBe('');
  await page.context().storageState({ path: '.auth/admin.json' });
});
