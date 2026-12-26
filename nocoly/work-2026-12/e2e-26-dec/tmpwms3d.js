const run = (cmd, args) => process.getBuiltinModule('child_process').execFileSync(cmd, args, {maxBuffer: 2e7}).toString();
// a file that stands on a record, as text (PDF or Word)
const fileText = async (a, name) => {
  const ext = (a.ext || '').toLowerCase(), f = `${ems.dir}/${name}${ext}`, w = page1.waitForEvent('download', {timeout: 45000});
  await page1.evaluate(([h, n]) => { const x = document.createElement('a'); x.href = h; x.download = n; x.target = '_blank'; document.body.appendChild(x); x.click(); x.remove(); }, [a.downloadUrl || a.viewUrl, name + ext]); await (await w).saveAs(f);
  return (ext === '.pdf' ? run('pdftotext', ['-layout', f, '-']) : run('unzip', ['-p', f, 'word/document.xml']).replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')).replace(/\s+/g, ' ').trim();
};
const files = async id => { try { return JSON.parse((await api.get('Transfers', id, ['Printed Documents']))['Printed Documents'] || '[]'); } catch (e) { return []; } };
await T.step(7, async c => {
  const N = S.names, A = shelf('shelfA'); c.eq('Email Confirmation of the company', (await api.find('Companies', 'NOCOLY', ['Email Confirmation']))[0]['Email Confirmation'], 'off'); await ems.open('Transfers', T.need('B'));
  if ((await api.get('Transfers', S.B, ['Status'])).Status !== 'Done') await press(c, 'Validate');
  await c.until('Transfers', S.B, {'Status': 'Done', 'Effective Date': now}, 90); await stockIs(c, N.panel, {[A]: [60, 60, 0]}); await c.until('Product Variants', S.panelV, {'On Hand': 60}, 60);
  let f = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !f.length; await sleep(2000)) f = await files(S.B); c.eq('printed documents', f.length, 1); c.saw('file: ' + f.map(x => `${x.originalFilename}${x.ext}`).join(', '));
  await sleep(5000); await c.rec('Transfers', S.B, {'Shipping Cost': x => num(x) === 0}); S.Bno = (await api.get('Transfers', S.B, ['Reference'])).Reference;
}, {limit: 260});
await T.step(8, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, f = (await files(T.need('B')))[0]; c.ok('a slip is there', !!f); await ems.open('Transfers', S.B); await ems.tab('Note'); c.eq('Printed Documents shown', await ems.visible('Printed Documents'), true);
  const t = await fileText(f, `${T.id}-slip`); S.slip = t.slice(0, 1500); c.has('company', t, 'NOCOLY SDN. BHD.'); c.has('customer', t, B.customer); c.has('reference', t, S.Bno); c.has('product', t, N.panel); c.ok('90 Units', /\b90(\.0+)? ?Units/.test(t), t.slice(0, 500)); c.has('tracking number', t, 'UW123');
}, {limit: 150});
// step 9: the drawing is sent to the file store. From the browser of a cloud session the store answers 400 "token parse error" (nocoly/BUILDING.md: the connection replaces the header the upload needs).
// Then the rest of the step cannot be seen here; as soon as the upload works, the step is tested whole.
let sent = null;
if (T.done[9] !== 'pass' && S.B && !(T.upto && T.upto < 9)) {
  await ems.open('Transfers', S.B); if ((await names()).includes('Sign')) {
    await ems.press('Sign', {confirm: false}); const w = page1.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.signature button').first().click(); const cv = page1.locator('canvas:visible').last(); await cv.waitFor({timeout: 15000}); await sleep(900); const b = await cv.boundingBox(), m = page1.mouse;
    await m.move(b.x + 80, b.y + 120); await m.down(); for (const [x, y] of [[120, 60], [160, 140], [200, 70], [240, 140], [300, 90], [380, 100]]) await m.move(b.x + x, b.y + y, {steps: 8}); await m.up(); await sleep(500);
    const up = page1.waitForResponse(r => /upload\/putb64/.test(r.url()), {timeout: 30000}).catch(() => null); await page1.locator('.hap-popover:visible button').filter({hasText: /^\s*Confirm\s*$/}).last().click(); const r = await up; sent = {status: r ? r.status() : 0, text: r ? (await r.text().catch(() => '')).slice(0, 120) : 'no answer'}; await sleep(1500);
    if (sent.status === 200) { await ems.idle(700, 9000); await w.locator('button').filter({hasText: /^\s*OK\s*$/}).last().click(); await sleep(2500); }
    else { await page1.locator('.hap-popover:visible .icon-close').last().click().catch(() => {}); await sleep(400); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(600); }
  }
}
if (sent && sent.status !== 200) T.skip(9, `the window Sign opens and takes the drawing, but this test browser cannot store it: the file store answers ${sent.status} ${sent.text}`);
else await T.step(9, async c => {
  await c.until('Transfers', T.need('B'), {'Signature': /\S/}, 60); await ems.open('Transfers', S.B); await ems.tab('Additional Info'); const s = await ems.item('Signature'); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 15000 && !n; await sleep(700)) n = await s.loc.locator('img').evaluateAll(es => es.filter(e => e.complete && e.naturalWidth > 20).length);
  c.ok('the drawing is shown', n === 1, n); c.ok('the button Sign is gone', !(await names()).includes('Sign'), (await names()).join(', '));
}, {limit: 150});
await T.step(10, async c => {
  const N = S.names, A = shelf('shelfA'); await ems.open('Transfers', T.need('A'));
  if ((await api.get('Transfers', S.A, ['Status'])).Status !== 'Done') {
    await press(c, 'Validate'); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks for a backorder', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', '));
    await c.rec('Transfers', S.A, {'Status': 'Ready'}); await press(c, 'Create Backorder');
  }
  await c.until('Transfers', S.A, {'Status': 'Done', 'Shipping Cost': 12}, 90); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !r.length; await sleep(1500)) r = await api.related('Transfers', S.A, 'Backorders', ['Reference']); c.eq('backorders of A', r.length, 1); S.A2 = r[0] && r[0]._rowid;
  await c.until('Transfers', T.need('A2'), {'Status': 'Waiting', 'Backorder Of': (await api.get('Transfers', S.A, ['Reference'])).Reference}, 60); await c.lines('Transfers', S.A2, 'Operations', [{'Product': N.panel, 'Demand': 40}], {secs: 30});
  await stockIs(c, N.panel, {}); await c.until('Product Variants', S.panelV, {'On Hand': zero}, 60);
  for (const l of await api.related('Transfers', S.A, 'Operations', ['Product', 'Quantity'])) c.eq('delivered with A', l.Quantity, 60);
}, {limit: 300});
