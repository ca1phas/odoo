import { test as base, expect, TestInfo } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { Ems } from './ems';
import { activeRole, Stored } from './admin';
import { enterRole, expectRole, leaveRole } from './role';
import { evidence } from './evidence';

export type Flow = { id: string; role: string; title: string; kind: string; preconditions: string; steps: string[]; expected: string[]; spec: string; assumed: boolean; blocked?: string };
export type World = {
  ems: Ems;                                    // the screen
  stored: Stored;                              // what is saved, read as full admin (refuses while a role is active)
  seen: Stored;                                // the same reads with the rights of the role that is active: for ids and waits inside as(…)
  name: (word: string) => string;              // 'customer' → 'CRM-TEST01012330 07 customer'
  day: (plus?: number) => string;              // a date, 2027-01-31
  /** Does the steps as this role: switches role debug on, checks it on screen, and always leaves it again. */
  as: <T>(role: string, steps: () => Promise<T>) => Promise<T>;
  /** A requirement beside the main goal: when only such ones fail, the flow is "partly". */
  also: (what: string, check: () => Promise<unknown>) => Promise<void>;
};
const RUN = process.env.RUN_ID!;

/** Every action on the screen becomes a named step with its time, in the report and in the trace. */
function named(ems: Ems): Ems {
  const short = (a: unknown) => a instanceof RegExp ? String(a) : typeof a === 'function' ? '' : typeof a === 'string' ? a : JSON.stringify(a, (_, v) => v instanceof RegExp ? String(v) : v);
  return new Proxy(ems, { get(t: any, k: string) { const f = t[k]; if (typeof f !== 'function' || ['field', 'newButton', 'constructor'].includes(k)) return f;
    return (...a: unknown[]) => base.step(`${k} ${a.map(short).filter(Boolean).join(' · ')}`.slice(0, 160), () => f.apply(t, a)); }, set(t: any, k: string, v) { t[k] = v; return true; } });
}

const test = base.extend<{ world: World }>({
  world: async ({ page }, use, info) => {
    const id = info.title.split(' ')[0], [mod, no] = [id.replace(/-\d+$/, ''), id.match(/\d+$/)?.[0] || '0'], prefix = `${mod}-${RUN}`; let role = '', shot = false; const missed: string[] = [];
    const ems = named(new Ems(page, prefix)), last = (r: string) => evidence(page, `${id}.jpg`, RUN, [r], false).catch(e => console.log(`no last picture for ${id}: ${e.message.split('\n')[0]}`)),      // what the role saw last, for a fault that only shows in the saved data
      picture = async () => { if (shot || page.isClosed() || page.url() === 'about:blank') return; shot = true; await page.screenshot({ path: info.outputPath('at-the-failure.png') }).then(() => info.attach('at the failure', { path: info.outputPath('at-the-failure.png'), contentType: 'image/png' })).catch(() => {}); await evidence(page, `${id}.jpg`, RUN, role ? [role] : []).catch(e => console.log(`no evidence picture for ${id}: ${e.message.split('\n')[0]}`)); };
    page.on('dialog', d => d.accept().catch(() => {}));
    // HAP keeps what was unsaved on a record that was left, and brings it back seconds after the record is opened again. Its blue bar lies over the buttons; a person presses Cancel on it first.
    await page.addLocatorHandler(page.locator('.editingBar:not([style*="overflow: hidden"])').filter({ hasText: 'Restored to the last interrupted content' }).filter({ has: page.getByText('Cancel', { exact: true }) }),      // no name
      async bar => { console.log(`${id}: HAP restored unsaved content; Cancel pressed`); await bar.getByText('Cancel', { exact: true }).click(); });
    const world: World = {
      ems, stored: new Stored(page.request, true), seen: new Stored(page.request, false), name: w => `${prefix} ${no} ${w}`, day: (n = 0) => new Date(Date.now() + 8 * 3600e3 + n * 864e5).toISOString().slice(0, 10),
      as: (r, steps) => test.step(`as ${r}`, async () => {
        if (role) throw new Error(`The role ${role} is still active`); await enterRole(page, r); role = r;
        try { const out = await steps(); expect(await activeRole(page.request), 'the role is still the same at the end of its steps').toBe(r); await last(r); return out; }
        catch (e) { await picture(); throw e; } finally { await leaveRole(page); role = ''; }
      }),
      also: (what, check) => test.step(`also: ${what}`, async () => { try { await check(); } catch (e: any) { await picture(); shot = false; missed.push(what); info.annotations.push({ type: 'missing', description: `${what}: ${String(e.message).replace(/\x1b\[[0-9;]*m/g, '').split('\n').slice(0, 6).join(' ')}` }); } }),
    };
    const left = await activeRole(page.request); if (left) { console.log(`${id}: the role ${left} was still on from the test before, which was broken off; switched off.`); await leaveRole(page); }
    await use(world);
    if (info.status !== info.expectedStatus) await picture();
    if (role) await leaveRole(page);                                            // the time of the test was up in the middle of a role
    expect(missed, 'requirements beside the main goal that are not met').toEqual([]);
  },
});

const books: Record<string, Flow[]> = {};
const book = (file: string) => { const f = path.join(path.dirname(file), 'flows.json'); return books[f] ||= JSON.parse(fs.readFileSync(f, 'utf8')); };
/** Registers the tests of one module. The texts of a flow stand in flows.json beside the spec file. */
export function flows(file: string) {
  const find = (id: string) => { const f = book(file).find(x => x.id === id); if (!f) throw new Error(`${id} is not in flows.json`); return f; };
  const notes = (f: Flow) => ({ annotation: [{ type: 'flow', description: JSON.stringify(f) }] });
  return {
    flow: (id: string, run: (w: World, info: TestInfo) => Promise<void>) => { const f = find(id); test(`${id} ${f.title}`, notes(f), async ({ world }, info) => run(world, info)); },
    /** Cannot be tested: why stands in flows.json as "blocked". */
    blocked: (id: string) => { const f = find(id); if (!f.blocked) throw new Error(`${id}: say in flows.json why it is blocked`); test(`${id} ${f.title}`, notes(f), () => { test.skip(true, `Blocked: ${f.blocked}`); }); },
  };
}
export { test, expect, expectRole };
