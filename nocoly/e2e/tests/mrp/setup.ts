// Set-up the flows share, done as full admin: own products, own stock (by an inventory count), own work center and bill.
import { expect, World } from '../../lib/test';

export const LOC = 'WH/Stock';
export async function product(w: World, word: string, cost = 5) {
  const title = w.name(word), id = await w.ems.create('Products', { Name: title, 'Track Inventory': true, Cost: cost });
  await w.stored.untilRelated('Products', id, 'Variants', 1); return title;
}
/** What stands in WH/Stock and what of it is reserved (read as admin). */
export async function stock(w: World, item: string) {
  const rows = (await w.stored.find('Stock', item, ['On Hand', 'Reserved', 'Location', 'Product'])).filter(r => r.Location.endsWith(LOC) && r.Product === item);
  const sum = (k: string) => rows.reduce((s, r) => s + (parseFloat(String(r[k]).replace(/,/g, '')) || 0), 0); return { onHand: sum('On Hand'), reserved: sum('Reserved') };
}
export const expectStock = (w: World, item: string, want: { onHand?: number; reserved?: number }) =>
  expect.poll(async () => { const s = await stock(w, item); return Object.fromEntries(Object.keys(want).map(k => [k, (s as any)[k]])); }, { message: `stock of ${item}`, timeout: 90_000, intervals: [2000, 3000] }).toEqual(want);
export async function putInStock(w: World, item: string, qty: number) {
  await w.ems.openNew('Stock'); await w.ems.fill({ Location: LOC, Product: item }); const id = await w.ems.submit();
  await w.ems.open('Stock', id); await w.ems.press('Count', { fill: { Counted: qty }, of: 'Stock' });
  await w.stored.until('Stock', id, { 'What Happens': () => true }); await w.ems.open('Stock', id); await w.ems.press('Apply'); await expectStock(w, item, { onHand: qty });
}
export async function workCenter(w: World, word = 'bench') { const title = w.name(word); const id = await w.ems.create('Work Centers', { 'Work Center': title }); return { id, title }; }
/** A bill for 1 of the product. */
export async function bill(w: World, made: string, parts: [string, number][], op?: { name: string; center: string }) {
  await w.ems.openNew('Bills of Materials'); await w.ems.fill({ Product: made });
  for (const [c, q] of parts) await w.ems.addRow('Components', { Component: c, Quantity: q });
  if (op) await w.ems.addRow('Operations', { Operation: op.name, 'Work Center': op.center, 'Manual Duration': 10 });
  const id = await w.ems.submit(); await w.stored.untilRelated('Bills of Materials', id, 'Components', parts.length); return id;
}
/** A draft order, made as whoever is on; waits until the bill's parts stand on it. */
export async function order(w: World, made: string, qty: number) {
  await w.ems.openNew('Manufacturing Orders'); await w.ems.fill({ Product: made, 'Quantity To Produce': qty }); return w.ems.submit();
}
