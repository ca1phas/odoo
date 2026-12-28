const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const sum = o => Object.values(o).reduce((a, x) => a + x, 0);
// how much of a product a transfer has reserved in all, wherever it lies
const reservedIs = async (c, id, name, want, secs = 90) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, q, want); return q; };
const freeIs = async (c, name, want, secs = 60) => { let s; for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (Object.values(s).reduce((a, x) => a + x[2], 0) === want || Date.now() - t0 > secs * 1000) break; } c.eq(`free of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, Object.values(s).reduce((a, x) => a + x[2], 0), want); return s; };
const opOf = async (id, name) => (await api.related('Transfers', id, 'Operations', ['Product'])).find(x => x.Product === name) || {};
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open('Transfers', id); await press(c, 'Cancel Transfer'); await c.until('Transfers', id, {'Status': 'Cancelled'}, 90); };
