const two = await ems.twin();
const B = async (e, name) => { const b = e.page.locator('.recordHeader .recordCustomButton').filter({hasText: new RegExp('^\\s*' + name + '\\s*$')}).first(); await b.waitFor({timeout: 15000}); return b; };
const hit = async (e, name, wait = 0) => { await sleep(wait); const w = e.page.waitForResponse(r => /startProcess/.test(r.url()), {timeout: 30000}).catch(() => null), t0 = Date.now(); await (await B(e, name)).click({timeout: 5000}); const r = await w; let j = {}; try { j = await r.json(); } catch (x) {} return `sent ${clock(t0)} answered +${Date.now() - t0} ms: ${j.data === true || j.data && !j.data.code ? 'started' : JSON.stringify(j.data || j).slice(0, 120)}`; };
try {
  for (const gap of [0, 1200]) {
    const t = Date.now(); await ems.open(I, M.c); if ((await inv(M.c)).Status === 'Posted') { await ems.press('Reset to Draft'); await poll(() => inv(M.c), x => x.Status === 'Draft', 60); await sleep(7000); }
    await ems.open(I, M.c); await two.open(I, M.c); await B(ems, 'Confirm'); await B(two, 'Confirm'); const t1 = Date.now();
    const r = await Promise.all([hit(ems, 'Confirm'), hit(two, 'Confirm', gap)]); log('gap', gap, '| window 1', r[0], '| window 2', r[1]); let done = 0; await poll(() => inv(M.c), g => g.Status === 'Posted' && (done = Date.now()), 60); log('posted', done - t1, 'ms after'); await sleep(9000); log('notes', (await notes('press/confirm', t)).join(' | '));
  }
} finally { await two.page.close(); }
