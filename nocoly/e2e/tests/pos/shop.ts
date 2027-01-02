// The one shop of a run (made once, as admin) and the till (an own screen in a frame of the page).
import fs from 'fs';
import path from 'path';
import { expect, Frame } from '@playwright/test';
import type { World } from '../../lib/test';

const FILE = path.join(__dirname, '.shop.json');
export type Shop = { shop: string; shopId: string; till: string; tillId: string; cash: string; account: string; buyer: string; category: string; goods: string; drawer: string; journal: string };

/** Own drawer account, cash journal, two payment methods, one category, one product (RM 10.00 + 10% G), shop (limit 5.00, price control) and till. */
export async function shopOfRun({ ems, stored, name }: World): Promise<Shop> {
  const run = process.env.RUN_ID!;
  if (fs.existsSync(FILE)) { const c = JSON.parse(fs.readFileSync(FILE, 'utf8')); if (c.run === run) return c.shop; }
  const digits = run.slice(-4) + String(Date.now()).slice(-2), prefix = 'P' + String(Date.now()).slice(-4);
  const s = { shop: name('shop'), shopId: '', till: name('till'), tillId: '', cash: name('cash'), account: name('on account'), buyer: name('walk-in'), category: name('goods tab'), goods: name('mug'), drawer: name('drawer'), journal: name('cash journal') };
  const acc = async (word: string) => { const r = await stored.find('Chart of Accounts', word, ['Display Name', 'Account Name']); const hit = r.find(x => x['Account Name'] === word); if (!hit) throw new Error(`no account ${word}: ${r.map(x => x['Display Name']).join(', ')}`); return hit['Display Name']; };
  await ems.create('Contacts', { Name: s.buyer, Country: 'Malaysia' }, 'Contacts');
  await ems.create('Chart of Accounts', { Code: `2102${digits}`, 'Account Name': s.drawer, Type: 'Bank and Cash' });
  await ems.create('Journals', { 'Journal Name': s.journal, Type: 'Cash', 'Sequence Prefix': prefix, 'Default Account': `2102${digits} ${s.drawer}`, 'Suspense Account': await acc('Bank Suspense Account'), 'Profit Account': await acc('Cash Difference Gain'), 'Loss Account': await acc('Cash Difference Loss') });
  await ems.create('POS Payment Methods', { 'Method Name': s.cash, 'Payment Type': 'Cash', Journal: s.journal, Company: 'NOCOLY SDN. BHD.' });
  await ems.create('POS Payment Methods', { 'Method Name': s.account, 'Payment Type': 'Customer Account', Company: 'NOCOLY SDN. BHD.' });
  await ems.create('POS Categories', { 'Category Name': s.category });
  const p = await ems.create('Products', { Name: s.goods, 'Product Type': 'Service', 'Sales Price': 10, 'Sales Taxes': '10% G', 'Available in POS': true, 'Point of Sale Category': s.category });
  await stored.untilRelated('Products', p, 'Variants', 1);
  s.shopId = await ems.create('POS Configs', { 'Point of Sale Name': s.shop, Company: 'NOCOLY SDN. BHD.', 'Operation Type': 'Shah Alam: Deliveries', 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': s.buyer,
    'Payment Methods': [s.cash, s.account], 'Restrict Categories': true, 'Available PoS Product Categories': s.category, 'Set Maximum Difference': true, 'Authorized Difference': 5, 'Price Control': true });
  s.tillId = await ems.create('POS Terminals', { 'Terminal Name': s.till, 'POS Configuration': s.shop });
  fs.writeFileSync(FILE, JSON.stringify({ run, shop: s }, null, 1));
  return s;
}

type W = World;
/** A button that opens a form and then asks "are you sure" (Confirm Opening, Close & Reconcile). The shared press() does not answer the second window. */
export async function pressSure({ ems }: W, name: string, fill: Record<string, number | string>) {
  const n = ems.writes.length; await ems.press(name, { stop: true, fill, of: 'Sessions' });
  await ems.page.getByRole('dialog').filter({ visible: true }).last().getByRole('button', { name: /^(OK|Submit)$/ }).last().click();
  await ems.page.getByRole('button', { name: 'Confirm', exact: true }).last().click();
  await expect.poll(() => ems.writes.length - n, { message: `"${name}" reached the server`, timeout: 45_000 }).toBeGreaterThan(0);
  expect(ems.writes.slice(n).filter(x => !x.ok).map(x => x.call), `the server accepted "${name}"`).toEqual([]); await ems.settled();
}
/** The shop's session that is not closed, as admin reads it. */
export async function liveSession({ stored }: W, shop: Shop) {
  const all = await stored.related('POS Configs', shop.shopId, 'Sessions', ['Session ID', 'Status']);
  return all.find(x => x.Status !== 'Closed & Posted' && x.Status !== '') || null;
}
/** As admin: leaves the shop with no open session (only this run's own shop). Used before and after a test. */
export async function freeShop(w: W, shop: Shop) {
  const { ems, stored } = w;
  for (let i = 0; i < 2; i++) {
    const s = await liveSession(w, shop); if (!s) return;
    if (s.Status !== 'Opening Control') for (const o of await stored.related('Sessions', s.rowId, 'POS Orders', ['Status'])) if (o.Status === 'New') { await ems.open('POS Orders', o.rowId); await ems.press('Cancel Order'); await stored.until('POS Orders', o.rowId, { Status: 'Cancelled' }); }
    await ems.open('Sessions', s.rowId);
    if (s.Status === 'Opening Control') await ems.press('Cancel Session');
    else {
      const now = await stored.get('Sessions', s.rowId, ['Expected Cash in Drawer']);
      if (s.Status === 'In Progress') await pressSure(w, 'Close & Reconcile', { 'Closing Cash Counted': Number(now!['Expected Cash in Drawer'].replace(/[^\d.-]/g, '') || 0) });
      else await ems.press('Accept Difference & Close');
    }
    await expect.poll(async () => await liveSession(w, shop), { message: 'the shop of this run is free again', timeout: 90_000, intervals: [2000] }).toBeNull();
  }
}
/** Opens a session with this float and confirms it, with the buttons of the back office. Works as admin or as a role. Returns the session id. */
export async function openSession(w: W, shop: Shop, float: number): Promise<string> {
  const { ems } = w;
  await ems.open('POS Configs', shop.shopId); await ems.press('Open Session');
  let id = '';
  await expect.poll(async () => { const r = await sessionsOf(w, shop); id = r.find(x => x.Status === 'Opening Control')?.rowId || ''; return id; }, { message: 'a session in Opening Control', timeout: 60_000, intervals: [2000] }).not.toBe('');
  await ems.open('Sessions', id); await pressSure(w, 'Confirm Opening', { 'Opening Cash Counted': float });
  await expect.poll(async () => (await sessionsOf(w, shop)).find(x => x.rowId === id)?.Status, { message: 'the session is in progress', timeout: 60_000, intervals: [2000] }).toBe('In Progress');
  return id;
}
/** Reads with the rights of whoever is active now. */
export async function sessionsOf({ ems }: W, shop: Shop) {
  const { Stored } = await import('../../lib/admin');
  return new Stored(ems.page.request, false).related('POS Configs', shop.shopId, 'Sessions', ['Session ID', 'Status']);
}

// ── the till ─────────────────────────────────────────────────────────────────
export class Till {
  constructor(private w: W) {}
  get f(): Frame { const f = this.w.ems.page.frames().find(x => /\/freefield/.test(x.url())); if (!f) throw new Error('The till is not on the screen'); return f; }
  async open(shop: Shop) {
    await this.w.ems.open('POS Terminals', shop.tillId, 'Register');
    await expect.poll(() => this.w.ems.page.frames().some(x => /\/freefield/.test(x.url())), { message: 'the till frame', timeout: 60_000 }).toBe(true);
    await expect(this.f.getByTitle('Session'), 'the till has loaded').toBeVisible({ timeout: 90_000 });
  }
  button(name: string | RegExp) { return this.f.getByRole('button', { name, exact: typeof name === 'string' }).last(); }
  async press(name: string | RegExp) { await this.button(name).click(); }
  async text() { return (await this.f.getByText(/./).allInnerTexts()).join(' '); }
  async says(what: string | RegExp) { await expect(this.f.getByText(what).first()).toBeVisible({ timeout: 30_000 }); }
  async tap(product: string) { await this.f.getByTitle(product, { exact: true }).click(); }
  async keys(s: string) { for (const ch of s) await this.f.getByRole('button', { name: ch === '<' ? '⌫' : ch, exact: true }).click(); }
  /** Money on the till: the amount standing right of a label such as Total or Change. */
  async amount(label: string | RegExp) { const t = await this.f.evaluate(() => document.body.innerText.replace(/\u00a0/g, ' ')); const re = label instanceof RegExp ? label : new RegExp(`(?:^|\\n)\\s*${label}\\s*\\n?\\s*(?:RM)?\\s*(-?[\\d,]+\\.\\d\\d)`); const m = t.match(re); return m ? parseFloat(m[1].replace(/,/g, '')) : NaN; }
  async expectAmount(label: string | RegExp, want: number) { await expect.poll(() => this.amount(label), { message: `till: ${label}` }).toBeCloseTo(want, 2); }
  /** Payment with cash, the typed amount, Validate. Returns when the receipt is there. */
  async payCash(shop: Shop, given: string) { await this.press('Payment'); await this.press(new RegExp(`${shop.cash}$`)); await this.keys(given); }
  async validate() { await this.press('Validate'); await expect(this.button('New Order'), 'the receipt').toBeVisible({ timeout: 90_000 }); }
}
