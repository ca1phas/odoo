const two = await ems.twin(), t = Date.now();
try {
  await ems.open(I, M.c); log('reset', JSON.stringify(await ems.press('Reset to Draft')).slice(0, 200)); await poll(() => inv(M.c), x => x.Status === 'Draft', 60); await sleep(6000);
  await ems.open(I, M.c); await two.open(I, M.c); const cl = async e => { const b = e.page.locator('.recordHeader .recordCustomButton').filter({hasText: /^\s*Confirm\s*$/}).first(); return {b, off: await b.isDisabled()}; };
  const x = await cl(ems), y = await cl(two); log('buttons off?', x.off, y.off); const n0 = ems.net.length, m0 = two.net.length;
  await Promise.all([x.b.click(), y.b.click()]); log('clicked both', clock()); await sleep(5000);
  log('window 1:', JSON.stringify(ems.net.slice(n0).map(r => [r.call, r.json && (r.json.data === undefined ? r.json : r.json.data)])).slice(0, 500), JSON.stringify(await ems.msgs()).slice(0, 200)); log('window 2:', JSON.stringify(two.net.slice(m0).map(r => [r.call, r.json && (r.json.data === undefined ? r.json : r.json.data)])).slice(0, 500), JSON.stringify(await two.msgs()).slice(0, 200));
  await poll(() => inv(M.c), g => g.Status === 'Posted', 60); await sleep(12000); await tell('c', M.c); log('notes', (await notes('press/confirm', t)).join(' | '));
} finally { await two.page.close(); }
