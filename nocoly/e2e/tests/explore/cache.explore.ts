import { test, expect, Page } from '@playwright/test';
import { Ems } from '../../lib/ems';
import { enterRole, leaveRole } from '../../lib/role';

// What does HAP keep in the browser, so that a role could be shown what the administrator had on screen? Run: ./run.sh explore -g "kept in the browser"
const kept = (page: Page) => page.evaluate(async () => {
  const size = (s: Storage) => Object.keys(s).map(k => `${k.replace(/[0-9a-f-]{24,}/g, '…')}:${(s.getItem(k) || '').length}`);
  const dbs: string[] = [];
  for (const d of await indexedDB.databases()) await new Promise<void>(done => { const q = indexedDB.open(d.name!); q.onerror = () => done(); q.onsuccess = async () => { const db = q.result; for (const s of Array.from(db.objectStoreNames)) await new Promise<void>(next => { const k = db.transaction(s).objectStore(s).getAllKeys(); k.onsuccess = () => { dbs.push(`${d.name}/${s}: ${k.result.length} ${JSON.stringify(k.result.slice(0, 12)).slice(0, 600)}`); next(); }; k.onerror = () => next(); }); db.close(); done(); }; });
  return { local: size(localStorage), session: size(sessionStorage), dbs, caches: 'caches' in window ? await caches.keys() : [] };
});
const bar = async (page: Page) => (await page.locator('.workSheetViewsList, .viewsScroll, [class*=viewsScroll], .workSheetSwitchViewItem').allInnerTexts()).join(' | ').replace(/\s*\n\s*/g, ' | ').slice(0, 400);

test('kept in the browser after a change of role', async ({ page }) => {
  test.setTimeout(600_000);
  const ems = new Ems(page, 'X'); const calls: string[] = [];
  page.on('response', async r => { if (/GetWorksheet(Info|ById)/.test(r.url())) { const d = (await r.json().catch(() => ({})))?.data; calls.push(`${r.url().split('/').pop()} ${d?.name} roleType ${d?.roleType} views ${(d?.views || []).map((v: any) => v.name).join(',')}`); } });
  const say = async (t: string) => { console.log(`\n== ${t}\nbar: ${await bar(page)}\n${calls.splice(0).filter(c => /Operation Deck/.test(c)).join('\n')}`); };
  await ems.openList('Operation Deck', 'Contacts'); await say('administrator'); console.log(JSON.stringify(await kept(page), null, 1));
  for (const role of ['Sales Manager', 'POS Cashier']) {
    try {
      await enterRole(page, role); await say(`${role}: just switched`);
      await ems.openList('Operation Deck', 'Contacts'); await say(`${role}: opened as the tests do`); console.log(JSON.stringify(await kept(page), null, 1));
      await page.reload(); await ems.settled(); await say(`${role}: loaded again`);
      await page.evaluate(async () => { sessionStorage.clear(); for (const d of await indexedDB.databases()) indexedDB.deleteDatabase(d.name!); for (const c of await caches.keys()) await caches.delete(c); for (const k of Object.keys(localStorage)) localStorage.removeItem(k); });
      await ems.openList('Operation Deck', 'Contacts'); await say(`${role}: everything kept is thrown away`);
    } finally { await leaveRole(page); }
  }
});
