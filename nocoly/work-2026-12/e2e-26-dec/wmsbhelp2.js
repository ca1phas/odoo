// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 90) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 90) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 90); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 120); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 90); };
const errOf = async id => (await api.get(TR, id, ['Stock Validation Message']))['Stock Validation Message'] || '';
