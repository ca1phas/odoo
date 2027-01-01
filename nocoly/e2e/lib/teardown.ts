import { request } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { APP } from './data';
import { activeRole } from './admin';

/** Whatever happened in the run: no role stays switched on. */
export default async function teardown() {
  const file = path.join(__dirname, '..', '.auth', 'admin.json'); if (!fs.existsSync(file)) return;
  const r = await request.newContext({ baseURL: process.env.EMS_URL || 'https://www.nocoly.com', storageState: file });
  const left = await activeRole(r).catch(() => '?');
  if (left) await r.post('/wwwapi/AppManagement/SetDebugRoles', { data: { appId: APP, roleIds: [] } });
  const now = await activeRole(r); if (now) throw new Error(`Role debug is still on: ${now}. Leave it by the cross at the foot of the menu.`);
  if (left) console.log(`Role debug was left on (${left}); switched off.`);
  await r.dispose();
}
