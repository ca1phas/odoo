// a press within a second of saving: a second window stands ready on another draft of mine, and its press goes out for the new invoice
const t = Date.now(), two = await ems.twin();
try {
  await two.open(I, M.x0); const id = await draft(ems, NM('Changi Trading'), NM('advice')), t0 = Date.now(); M.f1 = id; keep(); let sent = 0; const u = /\/startProcess/, h = async route => { const b = route.request().postData().split(M.x0).join(id); sent = Date.now(); await route.continue({postData: b}); };
  await two.page.route(u, h); await two.press('Confirm').catch(e => log('press', String(e).slice(0, 160))); await two.page.unroute(u, h); await poll(() => inv(id), g => g.Status === 'Posted', 110); log(`f1: Confirm ${((sent - t0) / 1000).toFixed(1)} s after saving, posted ${((Date.now() - sent) / 1000).toFixed(0)} s later; the other draft: ${(await inv(M.x0)).Status}`); await sleep(5000); await tell('f1', id);
  // pressed 6 s after saving, and once more from another window while Confirm still waits
  const id6 = await draft(ems, NM('Changi Trading'), NM('advice')), t6 = Date.now(); M.f6 = id6; keep(); await ems.open(I, id6); await sleep(Math.max(0, 6000 - (Date.now() - t6))); const at = Date.now(); await ems.press('Confirm'); await two.open(I, id6); await sleep(Math.max(0, 15000 - (Date.now() - t6))); const at2 = Date.now(), r2 = await two.press('Confirm').catch(e => ({error: String(e).slice(0, 120)}));
  await poll(() => inv(id6), g => g.Status === 'Posted', 110); log(`f6: Confirm ${((at - t6) / 1000).toFixed(1)} s and again ${((at2 - t6) / 1000).toFixed(1)} s after saving (${r2.error || 'pressed'}), posted ${((Date.now() - t6) / 1000).toFixed(0)} s after saving`); await sleep(12000); await tell('f6', id6);
} finally { await two.page.close(); }
