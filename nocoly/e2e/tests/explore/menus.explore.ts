// Step 1: looks at the app as every role. Not a test of a userflow: it writes results/menus.json, the on-screen side of the module map.
import fs from 'fs';
import path from 'path';
import { expect, test } from '@playwright/test';
import { roles, screens } from '../../lib/data';
import { Ems } from '../../lib/ems';
import { enterRole, leaveRole } from '../../lib/role';

const file = path.join(__dirname, '..', '..', 'results', 'menus.json');
for (const r of roles) test(`menu of ${r.name}`, async ({ page }) => {
  const ems = new Ems(page, '-'); await enterRole(page, r.name);
  try {
    let shown: string[] = []; await ems.settled();
    await expect(async () => { const a = await ems.menu(); await ems.settled(); expect(await ems.menu()).toEqual(a); shown = a; }).toPass();
    const may = screens.filter(s => s.shown && (s.page ? r.pages.includes(s.name) : r.sheets[s.name]?.menu)).map(s => s.name), all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    all[r.name] = { shown, onlyInSettings: may.filter(x => !shown.includes(x)), onlyOnScreen: shown.filter(x => !may.includes(x)) }; fs.writeFileSync(file, JSON.stringify(all, null, 1));
  } finally { await leaveRole(page, r.name); }
});
