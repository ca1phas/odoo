// ═══ part 1
// Two orders want the last piece at the same second. One product per pair of orders; the first order of a pair is for the first shop, the second for the second shop.
S.names = S.names || {first: T.name('First Shop'), second: T.name('Second Shop'), lamp: T.name('last lamp'), clock: T.name('last clock'), vase: T.name('last vase')}; const N = S.names, KEYS = ['lamp', 'clock', 'vase'];
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
// jobs shared by two windows, so that the set-up is quick; a job that a slow machine broke off is done once more
const shared = async jobs => { const two = await ems.twin(), q = jobs.map(j => ({j, n: 0})), bad = []; const work = async e => { while (q.length) { const x = q.shift(); try { await x.j(e); } catch (err) { await e.cancelNew().catch(() => {}); if (++x.n < 3) q.push(x); else bad.push(err); } } }; try { await Promise.all([work(ems), work(two)]); } finally { await two.page.close(); } if (bad.length) throw bad[0]; };

await T.step(1, async c => {
  await shared([
    ...['first', 'second'].map(k => async e => { if (S[k]) return; const r = await e.create('Contacts', {'Name': N[k], 'Country': 'Malaysia'}, 'Contacts'); c.saved(k, r); S[k] = r.rowId; }),
    ...KEYS.map(k => async e => { if (S[k]) return; const r = await e.create('Products', {'Name': N[k], 'Sales Price': 100, 'Cost': 60, 'Sales Taxes': '10% G', 'Track Inventory': 'on'}, 'Products'); c.saved(k, r); S[k] = r.rowId; })]);
  for (const k of KEYS) { await c.rec('Products', T.need(k), {'Product Type': 'Goods', 'Track Inventory': 'on', 'Sales Price': 100, 'Sales Taxes': '10% G'}); await c.lines('Products', S[k], 'Variants', [{'Product': N[k]}], {secs: 60, exact: true}); }
  await shared(KEYS.map(k => async e => {
    if (!S[k + 'Q']) { const r = await e.create('Stock', {'Product': N[k], 'Location': 'WH/Stock', 'Counted': 1}, 'Stock'); c.saved('stock line ' + k, r); S[k + 'Q'] = r.rowId; }
    if (zero((await api.get('Stock', S[k + 'Q'], ['On Hand']))['On Hand'])) { await e.open('Stock', S[k + 'Q']); c.saved('Apply ' + k, await e.press('Apply')); } }));
  for (const k of KEYS) { await c.until('Stock', T.need(k + 'Q'), {'Location': 'WH/Stock', 'On Hand': 1, 'Reserved': zero, 'Free To Use': 1}, 90); await c.until('Products', S[k], {'On Hand': 1, 'Forecasted': 1}, 90); }
}, {limit: 1000});
await T.step(2, async c => {
  await shared(KEYS.flatMap(k => ['first', 'second'].map(who => async e => { const o = `${k}_${who}`; if (S[o]) return;
    await e.startNew('Orders', 'Quotations & Orders'); await e.fill({'Customer': N[who], 'Customer Reference': `${N[k]} ${who}`}); await e.addRow('Order Lines', {'Product': N[k], 'Quantity': 1});
    if ((await e.value('Warehouse')) !== 'Shah Alam Warehouse') await e.fill({'Warehouse': 'Shah Alam Warehouse'}); const r = await e.submit(); c.saved(o, r); S[o] = r.rowId; })));
  for (const k of KEYS) for (const who of ['first', 'second']) await c.until('Orders', T.need(`${k}_${who}`), {'Status': 'Quotation', 'Customer': N[who], 'Warehouse': 'Shah Alam Warehouse', 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 60);
  for (const k of KEYS) await c.rec('Stock', S[k + 'Q'], {'On Hand': 1, 'Reserved': zero});
}, {limit: 1000});

// ═══ part 2
const N = S.names, KEYS = ['lamp', 'clock', 'vase'], TR = 'Transfers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
// the deliveries of an order, each as status and pieces reserved (or taken)
const deliveries = async order => Promise.all((await api.related('Orders', order, 'Deliveries', ['Status'])).map(async d => ({id: d._rowid, status: await status(TR, d._rowid), pieces: (await api.related(TR, d._rowid, 'Detailed Operations', ['Quantity'])).reduce((s, l) => s + num(l.Quantity), 0)})));
const one = async id => { const [st, l] = await Promise.all([status(TR, id), api.related(TR, id, 'Detailed Operations', ['Quantity'])]); return `${st} ${l.reduce((s, x) => s + num(x.Quantity), 0)}`; };
const stock = async k => { const s = await api.get('Stock', S[k + 'Q'], ['On Hand', 'Reserved', 'Free To Use']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const total = async k => (await api.find('Stock', N[k], ['Product', 'Location', 'On Hand', 'Reserved'])).filter(x => x.Product === N[k] && /^(WH|Shah)/.test(x.Location));      // every line of the product in the house
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
await T.step(3, async c => {
  const two = await ems.twin();
  try { for (const k of KEYS) {
    const o = ['first', 'second'].map(w => T.need(`${k}_${w}`)); if ((await status('Orders', o[0])) === 'Quotation' && (await status('Orders', o[1])) === 'Quotation') { await Promise.all([ems.open('Orders', o[0]), two.open('Orders', o[1])]); const x = await together(two, () => ems.press('Confirm'), () => two.press('Confirm')); c.saw(`${k}: Confirm ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`); }
    for (const id of o) await c.until('Orders', id, {'Status': 'Sales Order'}, 90);
  } } finally { await two.page.close(); }
  for (const k of KEYS) {
    const o = ['first', 'second'].map(w => S[`${k}_${w}`]), read = async () => (await Promise.all(o.map(deliveries))).flat(), good = v => v.length === 2 && v.map(d => `${d.status} ${d.pieces}`).sort().join(', ') === 'Ready 1, Waiting 0';
    await poll(read, good, 120); await sleep(4000); const d = await Promise.all(o.map(deliveries)); c.eq(`${k}: deliveries of each order`, d.map(x => x.length).join(' and '), '1 and 1'); c.eq(`${k}: the two deliveries`, d.flat().map(x => `${x.status} ${x.pieces}`).sort().join(', '), 'Ready 1, Waiting 0');
    c.eq(`${k}: stock line`, await stock(k), 'on hand 1, reserved 1'); const w = d.findIndex(x => x[0] && x[0].status === 'Ready'); if (w >= 0) { S[k + 'Won'] = d[w][0].id; S[k + 'Wait'] = (d[1 - w][0] || {}).id; S[k + 'WonOrder'] = o[w]; S[k + 'WaitOrder'] = o[1 - w]; }
  }
}, {limit: 1000});
await T.step(4, async c => {
  const ready = T.need('clockWon'), waits = T.need('clockWait'), two = await ems.twin();
  try {
    await ems.open(TR, ready); await two.open(TR, waits); const has = async e => (await e.buttons()).some(b => b.name === 'Check Availability' && b.enabled), a = await has(ems), b = await has(two); c.ok('offered on the delivery that waits', b, b);
    if (a) { const x = await together(two, () => ems.press('Check Availability'), () => two.press('Check Availability')); c.saw(`Check Availability on both, ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`); }
    else { c.saw('a delivery that is Ready does not offer Check Availability (nothing is left to reserve); so both windows press it on the one that waits'); await ems.open(TR, waits); const x = await together(two, () => ems.press('Check Availability'), () => two.press('Check Availability')); c.saw(`${x.gap} ms apart: ${x.r.map(say).join(' / ')}`); }
  } finally { await two.page.close(); }
  await sleep(15000); c.eq('the ready one', await one(ready), 'Ready 1'); c.eq('the waiting one', await one(waits), 'Waiting 0'); c.eq('stock line', await stock('clock'), 'on hand 1, reserved 1');
}, {limit: 400});

// ═══ part 3
const N = S.names, KEYS = ['lamp', 'clock', 'vase'], TR = 'Transfers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
// the deliveries of an order, each as status and pieces reserved (or taken)
const deliveries = async order => Promise.all((await api.related('Orders', order, 'Deliveries', ['Status'])).map(async d => ({id: d._rowid, status: await status(TR, d._rowid), pieces: (await api.related(TR, d._rowid, 'Detailed Operations', ['Quantity'])).reduce((s, l) => s + num(l.Quantity), 0)})));
const one = async id => { const [st, l] = await Promise.all([status(TR, id), api.related(TR, id, 'Detailed Operations', ['Quantity'])]); return `${st} ${l.reduce((s, x) => s + num(x.Quantity), 0)}`; };
const stock = async k => { const s = await api.get('Stock', S[k + 'Q'], ['On Hand', 'Reserved', 'Free To Use']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const total = async k => (await api.find('Stock', N[k], ['Product', 'Location', 'On Hand', 'Reserved'])).filter(x => x.Product === N[k] && /^(WH|Shah)/.test(x.Location));      // every line of the product in the house
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
await T.step(5, async c => {
  const id = T.need('lampWait'); await ems.open(TR, id); const p = await ems.press('Validate'); const m = await poll(async () => (await api.get(TR, id, ['Stock Validation Message']))['Stock Validation Message'] || (p.messages || []).concat(p.errors || []).join(' '), v => !!v && !/^(OK|Operation completed)$/.test(v), 60);
  c.eq('Validate is refused and says why', m, /nothing|reserved|no quantity|quantity 0|quantity/i); await sleep(5000); c.eq('the waiting delivery', await one(id), 'Waiting 0'); c.eq('stock line', await stock('lamp'), 'on hand 1, reserved 1');
}, {limit: 240});
await T.step(6, async c => {
  const a = T.need('lampWon'), b = T.need('clockWon'), two = await ems.twin();
  try { if ((await status(TR, a)) === 'Ready' && (await status(TR, b)) === 'Ready') { await Promise.all([ems.open(TR, a), two.open(TR, b)]); const x = await together(two, () => ems.press('Validate'), () => two.press('Validate')); c.saw(`Validate on both, ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`); } } finally { await two.page.close(); }
  for (const id of [a, b]) await c.until(TR, id, {'Status': 'Done'}, 120);
  for (const k of ['lamp', 'clock']) { await c.until('Stock', S[k + 'Q'], {'On Hand': zero, 'Reserved': zero}, 60); await c.until('Products', S[k], {'On Hand': 0, 'Forecasted': -1}, 90); const l = await total(k); c.ok(`${k}: no stock line below zero`, l.every(x => num(x['On Hand']) >= 0 && num(x.Reserved) >= 0), JSON.stringify(l.map(x => [x.Location, x['On Hand'], x.Reserved]))); }
}, {limit: 500});
await T.step(7, async c => {
  const ship = T.need('vaseWon'), order = T.need('vaseWonOrder'), waits = T.need('vaseWait'), two = await ems.twin();
  try { if (!S.vaseEnd) { await Promise.all([ems.open(TR, ship), two.open('Orders', order)]); const x = await together(two, () => ems.press('Validate'), () => two.press('Cancel')); S.vaseEnd = `Validate and Cancel ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`; } } finally { await two.page.close(); } c.saw(S.vaseEnd);
  await poll(async () => ({t: await status(TR, ship), o: await status('Orders', order)}), v => /Done|Cancelled/.test(v.t) && v.o === 'Cancelled', 120); await sleep(12000);
  const t = await one(ship), o = await status('Orders', order); c.saw(`the end: delivery ${t}, order ${o}, ${await stock('vase')}`); c.ok('the delivery has one clear end', /^(Done 1|Cancelled \d)$/.test(t), t);
  // the delivery, its operation and its line must tell the same story, and the order's line must say what left the house
  const op = (await api.related(TR, ship, 'Operations', ['Quantity', 'Status'])).map(x => `${x.Status} ${num(x.Quantity)}`).join(', '), line = (await api.related(TR, ship, 'Detailed Operations', ['Quantity', 'Status'])).map(x => x.Status).join(', '); c.saw(`its operation says ${op}, its line ${line}`);
  if (/^Done/.test(t)) { c.eq('shipped: stock line', await stock('vase'), 'on hand 0, reserved 0'); c.eq('shipped: the operation says so too', op, 'Done 1'); c.eq('shipped: the line says so too', line, 'Done'); c.eq('the other one waits on', await one(waits), /^(Waiting|Cancelled) 0$/);
    const l = await poll(async () => (await api.related('Orders', order, 'Order Lines', ['Quantity Delivered'])).map(x => num(x['Quantity Delivered'])).join(), v => v === '1', 60); c.eq('shipped: the order line says delivered', l, '1'); }
  else { if ((await one(waits)) !== 'Ready 1') { c.eq('called off: stock line', await stock('vase'), 'on hand 1, reserved 0'); await ems.open(TR, waits); c.saved('Check Availability', await ems.press('Check Availability')); } else c.saw('the delivery that waited got the piece by itself'); await poll(() => one(waits), v => v === 'Ready 1', 90); c.eq('called off: operation and line', `${op} / ${line}`, 'Cancelled 0 / Cancelled'); c.eq('the delivery that waited', await one(waits), 'Ready 1'); c.eq('stock line', await stock('vase'), 'on hand 1, reserved 1'); }
  const l = await total('vase'); c.ok('no stock line below zero', l.every(x => num(x['On Hand']) >= 0 && num(x.Reserved) >= 0), JSON.stringify(l.map(x => [x.Location, x['On Hand'], x.Reserved])));
}, {limit: 600});

// ═══ part 4
const N = S.names, KEYS = ['lamp', 'clock', 'vase'], TR = 'Transfers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
// the deliveries of an order, each as status and pieces reserved (or taken)
const deliveries = async order => Promise.all((await api.related('Orders', order, 'Deliveries', ['Status'])).map(async d => ({id: d._rowid, status: await status(TR, d._rowid), pieces: (await api.related(TR, d._rowid, 'Detailed Operations', ['Quantity'])).reduce((s, l) => s + num(l.Quantity), 0)})));
const one = async id => { const [st, l] = await Promise.all([status(TR, id), api.related(TR, id, 'Detailed Operations', ['Quantity'])]); return `${st} ${l.reduce((s, x) => s + num(x.Quantity), 0)}`; };
const stock = async k => { const s = await api.get('Stock', S[k + 'Q'], ['On Hand', 'Reserved', 'Free To Use']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const total = async k => (await api.find('Stock', N[k], ['Product', 'Location', 'On Hand', 'Reserved'])).filter(x => x.Product === N[k] && /^(WH|Shah)/.test(x.Location));      // every line of the product in the house
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(8, async c => {
  const id = T.need('lampWait'); if ((await status(TR, id)) !== 'Done') {
    if ((await one(id)) === 'Waiting 0') { if (/^on hand 0/.test(await stock('lamp'))) c.eq('Count 1, Apply', await Till.count(T.need('lampQ'), 1), ''); await poll(() => one(id), v => v === 'Ready 1', 120); }
    c.eq('the delivery that waited, by itself', await one(id), 'Ready 1'); c.eq('stock line', await stock('lamp'), 'on hand 1, reserved 1'); await ems.open(TR, id); c.saved('Validate', await ems.press('Validate')); }
  await c.until(TR, id, {'Status': 'Done'}, 120); await c.until('Stock', S.lampQ, {'On Hand': zero, 'Reserved': zero}, 60);
  for (const w of ['first', 'second']) await c.until('Orders', S['lamp_' + w], {'Status': 'Sales Order', 'Delivery Status': 'Fully Delivered'}, 90); await c.until('Products', S.lamp, {'On Hand': 0, 'Forecasted': 0}, 90);
}, {limit: 500});
await T.step(9, async c => {
  for (const k of ['clock', 'vase']) { const o = T.need(k + 'WaitOrder'); if ((await status('Orders', o)) !== 'Cancelled') { await ems.open('Orders', o); const p = await ems.press('Cancel'); c.saved(`Cancel ${k}`, p); } await c.until('Orders', o, {'Status': 'Cancelled'}, 90); }
  for (const k of ['clock', 'vase']) { await c.until(TR, S[k + 'Wait'], {'Status': 'Cancelled'}, 90); c.eq(`${k}: pieces left on the cancelled delivery`, await poll(async () => String((await one(S[k + 'Wait'])).split(' ').pop()), v => v === '0', 30), /^\d+$/); }
  for (const k of KEYS) { await c.until('Stock', S[k + 'Q'], {'Reserved': zero}, 60); const l = await total(k), hand = l.reduce((s, x) => s + num(x['On Hand']), 0); c.ok(`${k}: no stock line below zero`, l.every(x => num(x['On Hand']) >= 0 && num(x.Reserved) === 0), JSON.stringify(l.map(x => [x.Location, x['On Hand'], x.Reserved]))); await c.until('Products', S[k], {'On Hand': hand, 'Forecasted': hand}, 90); }
}, {limit: 500});
