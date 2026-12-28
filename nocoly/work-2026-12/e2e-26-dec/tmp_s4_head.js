const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// the lines of an order, as stored
const lines = async order => api.related('Orders', order, 'Order Lines', ['Product', 'Display Type', 'Description', 'Quantity', 'Quantity Delivered', 'Unit Price']);
// the money comes: the window must offer the whole amount, Manual Payment of the journal Bank, today
const pay = async (c, id, amount) => {
  await poll(async () => (await api.get('Invoices', id, ['Amount Due']))['Amount Due'], x => num(x) === amount, 60); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false});
  await c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': amount, 'Payment Date': T.day(0)}); c.saved('Pay', await ems.submit()); await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90);
};
// what a document books, debit less credit, by account: {'220100': 355.92, '440400': -324, …}
const booked = async (c, id, want) => {
  const right = o => Object.keys(o).length === Object.keys(want).length && Object.entries(want).every(([k, v]) => Math.abs((o[k] ?? NaN) - v) < .005);
  const o = await poll(async () => { const s = {}; for (const r of await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'])) { const k = String(r.Account).slice(0, 6); s[k] = Math.round(((s[k] || 0) + num(r.Debit) - num(r.Credit)) * 100) / 100; } return s; }, o => o && right(o)) || {};
  c.ok(`the entry (debit less credit by account) is ${JSON.stringify(want)}`, right(o), JSON.stringify(o)); c.eq('the entry balances', Math.round(Object.values(o).reduce((x, y) => x + y, 0) * 100) / 100, 0);
};
// what the button told the user: this browser does not show it, the run history keeps it
const DOWN = '6b2a9d95becccd95cf7fb58a', clock = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (since, title) => process.getBuiltinModule('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', DOWN, '--since', since, '--title', title], {timeout: 60000, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim();
