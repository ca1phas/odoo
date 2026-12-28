// ═══ part 1
// Two people change the same quotation: window A and window B stand on the same order.
S.names = S.names || {buyer: T.name('Shared Buyer'), chair: T.name('shared chair'), table: T.name('shared table')}; const N = S.names;
const O = 'Orders', TR = 'Transfers', OL = 'Order Lines', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// the lines of the order as a window shows them, and as they are stored: "chair 2 x 100"
const short = p => p === N.chair ? 'chair' : p === N.table ? 'table' : String(p || '?');
const shown = async e => { const l = await poll(() => e.rows(OL), v => v.length > 0, 15) || []; return l.map(x => `${short(x.Product)} ${num(x.Quantity)} x ${num(x['Unit Price'])}`); };
const stored = async () => (await api.related(O, S.order, OL, ['Product', 'Quantity', 'Unit Price'])).map(x => `${short(x.Product)} ${num(x.Quantity)} x ${num(x['Unit Price'])}`).sort().join(', ');
const lineNo = async (e, what) => { const l = await poll(() => shown(e), v => v.some(x => x.startsWith(what)), 20); const i = (l || []).findIndex(x => x.startsWith(what)); if (i < 0) throw new Error(`no line "${what}" on the screen: ${l}`); return i + 1; };
const both = async (c, two, want) => { await ems.reload(); await two.reload(); for (const [w, e] of [['A', ems], ['B', two]]) for (const [f, v] of Object.entries(want)) c.eq(`window ${w}, ${f}`, await poll(() => e.value(f), x => !!x, 10), v); };
const ORDER = async () => { T.need('order'); const two = await ems.twin(); await Promise.all([ems.open(O, S.order), two.open(O, S.order)]); return two; };
await T.step(1, async c => {
  if (!S.buyer) { await fresh(ems, 'Contacts', 'Contacts'); await ems.fill({'Name': N.buyer, 'Country': 'Malaysia'}); const r = await ems.submit(); c.saved('customer', r); S.buyer = r.rowId; }
  for (const [k, price] of [['chair', 100], ['table', 300]]) { if (!S[k]) { await fresh(ems, 'Products', 'Products'); await ems.fill({'Name': N[k], 'Sales Price': price, 'Cost': price * 0.6, 'Sales Taxes': '10% G', 'Track Inventory': 'off'}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } await c.rec('Products', S[k], {'Product Type': 'Goods', 'Track Inventory': 'off', 'Sales Price': price, 'Sales Taxes': '10% G'}); }
  for (const k of ['chair', 'table']) await c.lines('Products', T.need(k), 'Variants', [{'Product': N[k]}], {secs: 60});
  if (!S.order) { await fresh(ems, O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow(OL, {'Product': N.chair, 'Quantity': 2}); await ems.addRow(OL, {'Product': N.table, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await c.until(O, T.need('order'), {'Status': 'Quotation', 'Untaxed Amount': 500, 'Tax': 50, 'Total': 550}, 60); const two = await ORDER(); try { await both(c, two, {'Untaxed Amount': 500, 'Tax': 50, 'Total': 550}); } finally { await two.page.close(); }
}, {limit: 600});
await T.step(2, async c => {
  const two = await ORDER(), ref = T.name('PO 4711');
  try {
    if ((await api.get(O, S.order, ['Customer Reference']))['Customer Reference'] !== ref) { await ems.fill({'Customer Reference': ref}); c.saved('A saves the reference', await ems.save()); c.saw(`before B types, its page shows the reference: "${await two.value('Customer Reference')}"`); await two.fill({'Expiration': T.day(20)}); c.saved('B saves the expiration', await two.save()); }
    await c.until(O, S.order, {'Customer Reference': ref, 'Expiration': T.day(20)}, 30); await both(c, two, {'Customer Reference': ref, 'Expiration': T.day(20)}); await c.rec(O, S.order, {'Total': 550});
  } finally { await two.page.close(); }
}, {limit: 300});
await T.step(3, async c => {
  const two = await ORDER();
  try {
    if (!/chair 5 x/.test(await stored())) { const a = await lineNo(ems, 'chair'), b = await lineNo(two, 'chair'); await ems.editRow(OL, a, {'Quantity': 3}); c.saved('A saves 3', await ems.save()); c.saw(`before B types, its page shows: ${(await shown(two)).join(', ')}`); await two.editRow(OL, b, {'Quantity': 5}); c.saved('B saves 5', await two.save()); }
    c.eq('stored lines', await poll(stored, v => v === 'chair 5 x 100, table 1 x 300', 40), 'chair 5 x 100, table 1 x 300'); await c.until(O, S.order, {'Untaxed Amount': 800, 'Tax': 80, 'Total': 880}, 60); await both(c, two, {'Untaxed Amount': 800, 'Tax': 80, 'Total': 880});
  } finally { await two.page.close(); }
  // the log of the line: 2 → 3, then 3 → 5
  const id = (await api.related(O, S.order, OL, ['Product'])).find(x => x.Product === N.chair)._rowid, d = await api.call('Worksheet/GetWorksheetOperationLogs', {worksheetId: L.wsMeta(OL).id, rowId: id, pageIndex: 1, pageSize: 40, objectType: 2});
  const q = (d.logs || []).flatMap(l => l.child && l.child.length ? l.child : [l]).flatMap(w => ((w.operatContent || {}).logData || []).filter(x => x.name === 'Quantity').map(x => `${num(x.oldText || x.oldValue)} to ${num(x.newText || x.newValue)}`)); c.ok('the log shows both changes', q.includes('2 to 3') && q.some(x => /to 5$/.test(x)), q.join(', '));
}, {limit: 400});

// ═══ part 2
const N = S.names;
const O = 'Orders', TR = 'Transfers', OL = 'Order Lines', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// the lines of the order as a window shows them, and as they are stored: "chair 2 x 100"
const short = p => p === N.chair ? 'chair' : p === N.table ? 'table' : String(p || '?');
const shown = async e => { const l = await poll(() => e.rows(OL), v => v.length > 0, 15) || []; return l.map(x => `${short(x.Product)} ${num(x.Quantity)} x ${num(x['Unit Price'])}`); };
const stored = async () => (await api.related(O, S.order, OL, ['Product', 'Quantity', 'Unit Price'])).map(x => `${short(x.Product)} ${num(x.Quantity)} x ${num(x['Unit Price'])}`).sort().join(', ');
const lineNo = async (e, what) => { const l = await poll(() => shown(e), v => v.some(x => x.startsWith(what)), 20); const i = (l || []).findIndex(x => x.startsWith(what)); if (i < 0) throw new Error(`no line "${what}" on the screen: ${l}`); return i + 1; };
// the line at 250.00: the price stands outside the picture of the table, so the lines are opened from the last one up
const at250 = async e => { const l = await poll(() => shown(e), v => v.length >= 3, 20) || []; for (let i = l.length; i >= 1; i--) if (l[i - 1].startsWith('table')) { await e.openRow(OL, i); const p = num(await e.value('Unit Price', {ws: OL})); await e.closeRow(); if (p === 250) return i; } throw new Error('no line at 250.00 on the screen: ' + l); };
const both = async (c, two, want) => { await ems.reload(); await two.reload(); for (const [w, e] of [['A', ems], ['B', two]]) for (const [f, v] of Object.entries(want)) c.eq(`window ${w}, ${f}`, await poll(() => e.value(f), x => !!x, 10), v); };
const ORDER = async () => { T.need('order'); const two = await ems.twin(); await Promise.all([ems.open(O, S.order), two.open(O, S.order)]); return two; };
await T.step(4, async c => {
  const rounds = [[90, 2, 1050, 105, 1155], [80, 3, 1300, 130, 1430], [100, 1, 800, 80, 880]];
  for (let i = S.rounds || 0; i < 3; i++) {
    const [price, qty, net, tax, total] = rounds[i], want = `chair 5 x ${price}, table ${qty} x 300`, two = await ORDER();
    try {
      await ems.editRow(OL, await lineNo(ems, 'chair'), {'Unit Price': price}); await two.editRow(OL, await lineNo(two, 'table'), {'Quantity': qty}); const x = await together(two, () => ems.save(), () => two.save()); S.rounds = i + 1; c.saw(`round ${i + 1}: saved ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`);
      c.eq(`round ${i + 1}: stored lines`, await poll(stored, v => v === want, 40), want); await c.until(O, S.order, {'Untaxed Amount': net, 'Tax': tax, 'Total': total}, 60);
    } finally { await two.page.close(); }
  }
}, {limit: 700});
await T.step(5, async c => {
  const ref = T.name('PO 4712'), end = 'chair 5 x 100, table 1 x 300';
  if (!S.added) { const two = await ORDER(); try {
    await ems.addRow(OL, {'Product': N.table, 'Quantity': 1, 'Unit Price': 250}); c.saved('A adds a line', await ems.save()); S.added = 1; c.saw(`before B types, its page shows ${(await shown(two)).length} lines`); await two.fill({'Customer Reference': ref}); c.saved('B saves the new reference', await two.save());
    c.eq('stored lines', await poll(stored, v => v.includes('table 1 x 250'), 40), 'chair 5 x 100, table 1 x 250, table 1 x 300'); await c.until(O, S.order, {'Customer Reference': ref, 'Untaxed Amount': 1050, 'Total': 1155}, 60); } finally { await two.page.close(); } }
  if ((await stored()) !== end) { const two = await ORDER(); try {
    const a = await at250(ems); await two.editRow(OL, await at250(two), {'Quantity': 4});                      // B has typed 4, not saved yet
    await ems.deleteRow(OL, a); c.saved('A deletes the line', await ems.save()); const r = await two.save().catch(e => ({error: String(e.message).slice(0, 200)})); S.toldB = say(r); c.saw(`B saves after A and reads: ${S.toldB}`);
    c.eq('stored lines', await poll(stored, v => v === end, 40), end); await two.discard().catch(() => {}); await both(c, two, {'Total': 880}); c.eq('lines in window B after a reload', (await shown(two)).map(x => x.split(' x ')[0]).sort().join(', '), 'chair 5, table 1'); } finally { await two.page.close(); } }
  c.eq('stored lines at the end', await stored(), end); await c.until(O, S.order, {'Customer Reference': ref, 'Untaxed Amount': 800, 'Tax': 80, 'Total': 880}, 60);
}, {limit: 500});

// ═══ part 3
const N = S.names;
const O = 'Orders', TR = 'Transfers', OL = 'Order Lines', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// the lines of the order as a window shows them, and as they are stored: "chair 2 x 100"
const short = p => p === N.chair ? 'chair' : p === N.table ? 'table' : String(p || '?');
const shown = async e => { const l = await poll(() => e.rows(OL), v => v.length > 0, 15) || []; return l.map(x => `${short(x.Product)} ${num(x.Quantity)} x ${num(x['Unit Price'])}`); };
const stored = async () => (await api.related(O, S.order, OL, ['Product', 'Quantity', 'Unit Price'])).map(x => `${short(x.Product)} ${num(x.Quantity)} x ${num(x['Unit Price'])}`).sort().join(', ');
const lineNo = async (e, what) => { const l = await poll(() => shown(e), v => v.some(x => x.startsWith(what)), 20); const i = (l || []).findIndex(x => x.startsWith(what)); if (i < 0) throw new Error(`no line "${what}" on the screen: ${l}`); return i + 1; };
// the line at 250.00: the price stands outside the picture of the table, so the lines are opened from the last one up
const at250 = async e => { const l = await poll(() => shown(e), v => v.length >= 3, 20) || []; for (let i = l.length; i >= 1; i--) if (l[i - 1].startsWith('table')) { await e.openRow(OL, i); const p = num(await e.value('Unit Price', {ws: OL})); await e.closeRow(); if (p === 250) return i; } throw new Error('no line at 250.00 on the screen: ' + l); };
const both = async (c, two, want) => { await ems.reload(); await two.reload(); for (const [w, e] of [['A', ems], ['B', two]]) for (const [f, v] of Object.entries(want)) c.eq(`window ${w}, ${f}`, await poll(() => e.value(f), x => !!x, 10), v); };
const ORDER = async () => { T.need('order'); const two = await ems.twin(); await Promise.all([ems.open(O, S.order), two.open(O, S.order)]); return two; };
// what order and delivery say about both products: "5 chair, 1 table"
const wanted = async () => (await api.related(O, S.order, OL, ['Product', 'Quantity'])).map(x => `${num(x.Quantity)} ${short(x.Product)}`).sort().join(', ');
const demand = async () => (await api.related(TR, S.delivery, 'Operations', ['Product', 'Demand'])).map(x => `${num(x.Demand)} ${short(x.Product)}`).sort().join(', ');
await T.step(6, async c => {
  if ((await status(O, T.need('order'))) === 'Quotation') { const two = await ORDER(); try {
    await two.editRow(OL, await lineNo(two, 'chair'), {'Quantity': 6});                       // B has typed 6 on its page, which shows a quotation; A confirms; B saves at once
    c.saved('A presses Confirm', await ems.press('Confirm')); const r = await two.save().catch(e => ({error: String(e.message).slice(0, 200)})); S.toldB6 = say(r); } finally { await two.page.close(); } }
  c.saw(`B saves 6 after the Confirm of A and reads: ${S.toldB6}`); await c.until(O, S.order, {'Status': 'Sales Order'}, 90); S.delivery = S.delivery || ((await poll(() => api.related(O, S.order, 'Deliveries', []))) || [])[0]?._rowid; T.need('delivery');
  await poll(async () => (await wanted()) === (await demand()), v => v, 90); await sleep(8000); const o = await wanted(), d = await demand(); c.ok('the order says 5 or 6 chairs', /^[56] chair, 1 table$|^1 table, [56] chair$/.test(o), o); c.eq('the delivery says the same as the order', d, o); c.eq('one delivery', (await api.related(O, S.order, 'Deliveries', [])).length, 1);
  const six = /6 chair/.test(o); await c.until(O, S.order, {'Untaxed Amount': six ? 900 : 800, 'Tax': six ? 90 : 80, 'Total': six ? 990 : 880}, 60); c.saw(`the app takes ${six ? 'the 6 chairs on order and delivery' : '5: the late change is refused'}`);
}, {limit: 400});
await T.step(7, async c => {
  const d = T.need('delivery');
  if (!S.end) { const two = await ems.twin(); try { await Promise.all([ems.open(O, S.order), two.open(TR, d)]); const x = await together(two, () => ems.press('Cancel'), () => two.press('Validate')); S.end = `Cancel of the order and Validate of the delivery ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`; } finally { await two.page.close(); } } c.saw(S.end);
  await poll(async () => ({t: await status(TR, d), o: await status(O, S.order)}), v => /Done|Cancelled/.test(v.t) && v.o === 'Cancelled', 120); await sleep(15000);
  const t = await status(TR, d), n = p => p === N.chair ? 'chair' : 'table', ops = (await api.related(TR, d, 'Operations', ['Product', 'Quantity', 'Status'])).map(x => `${short(x.Product)} ${x.Status} ${num(x.Quantity)}`).sort().join(', '), lines = (await api.related(TR, d, 'Detailed Operations', ['Product', 'Status'])).map(x => `${short(x.Product)} ${x.Status}`).sort().join(', '), all = (await wanted()).split(', ').map(x => x.split(' ')).sort((a, b) => a[1] < b[1] ? -1 : 1);
  c.ok('the delivery has one clear end', /^(Done|Cancelled)$/.test(t), t); c.eq('its operations say the same', ops, all.map(([q, p]) => t === 'Done' ? `${p} Done ${q}` : `${p} Cancelled 0`).join(', ')); c.eq('its lines say the same', lines, all.map(([q, p]) => `${p} ${t}`).join(', '));
  const got = async () => (await api.related(O, S.order, OL, ['Product', 'Quantity Delivered'])).map(x => `${short(x.Product)} ${num(x['Quantity Delivered'])}`).sort().join(', '), want = all.map(([q, p]) => `${p} ${t === 'Done' ? q : 0}`).join(', '); c.eq('Quantity Delivered on the order', await poll(got, v => v === want, 60), want);
  await c.until(O, S.order, {'Status': 'Cancelled', 'Delivery Status': 'Nothing to Deliver'}, 60); c.saw('worksheets/16-orders.md: Delivery Status of a cancelled order is always Nothing to Deliver');
}, {limit: 500});
