const LIVE = !T.round && T.run === 1, N = S.names, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
// the customer's browser: a fresh window that has never seen the app
const signer = async id => { const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.up = '';
  p.on('requestfinished', async r => { if (/\/putb64\//.test(r.url())) { const a = await r.response(); let b = ''; try { b = (await a.text()).slice(0, 80).trim(); } catch (e) {} p.up = `${a.status()} ${b}`; } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem').first().waitFor({timeout: 25000}).catch(() => {}); await sleep(5000);
  return {p, text: async () => mask(await p.locator('body').innerText()), offers: async () => (await p.getByText('Accept & Sign', {exact: true}).filter({visible: true}).count()) > 0, close: () => g.close().catch(() => {})}; };
// draw a signature with the mouse and confirm it; '' = stored, else what the upload answered
const draw = async p => { await p.getByText('Add Signature', {exact: true}).click(); const cv = p.locator('canvas:visible').last(); await cv.waitFor({timeout: 10000}); await sleep(500); const b = await cv.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 40, y); await p.mouse.down();
  for (const [dx, dy] of [[70, -30], [90, 25], [120, -25], [150, 20], [190, -10], [230, 5]]) await p.mouse.move(b.x + dx, y + dy, {steps: 6}); await p.mouse.up(); await sleep(400); await p.getByText(/^\s*Confirm\s*$/).last().click(); for (let i = 0; i < 60 && !p.up; i++) await sleep(250); await sleep(1500); return /^200/.test(p.up) ? '' : (p.up || 'no answer'); };
const accept = async (p, name) => { const it = p.locator('.customFormItem').filter({hasText: 'Signed By'}).first(); await it.locator('.customFormControlBox, input, textarea').first().click(); await p.keyboard.type(name); await p.keyboard.press('Tab'); await sleep(500); await p.getByText('Accept & Sign', {exact: true}).last().click(); await sleep(6000); return mask(await p.locator('body').innerText()).slice(0, 300); };
const WHY = up => `The signature drawn on the page cannot be stored with this test connection: POST www.nocoly.com/file/mingdao/upload/putb64/… answered "${up}" (BUILDING.md: the connection replaces the header that the upload needs). `;
const quote = async (c, key, ref, days, more) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': ref, 'Expiration': T.day(days), 'Online Signature': 'on', ...more}); await ems.addRow('Order Lines', {'Product': N.survey, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; }
  await c.until('Orders', T.need(key), {'Status': 'Quotation', 'Total': 540, 'Expiration': T.day(days), 'Online Signature': /^(1|true|on|yes|✓)$/i}, 60); S[key + 'No'] = (await api.get('Orders', S[key], ['Number'])).Number; };
const share = async (c, key) => { if (!(await api.get('Orders', S[key], ['Signing Link']))['Signing Link']) { await ems.open('Orders', S[key]); c.saved('Share for Signature', await ems.press('Share for Signature')); } await c.until('Orders', S[key], {'Signing Link': /^https:\/\/\S+$/}, 90); };

// what a customer sees who opens the link: the page, and whether it still takes a signature
const visit = async (c, id, no, tag) => { const w = await signer(id); try { const t = await w.text(), open = await w.offers(); await w.p.screenshot({path: `${ems.dir}/${T.id}-${tag}.jpg`, type: 'jpeg', quality: 60}); c.saw(`the page says: ${t.replace(/^Restored to .*?Cancel Save /, '').slice(0, 130)}; Accept & Sign ${open ? 'is offered' : 'is not offered'}`);
  if (open) { const up = S.noSign && !T.round ? S.noSign : await draw(w.p); if (up) { S.noSign = up; c.saw('NOT TESTED: the signing itself. ' + WHY(up).slice(0, 170)); } else { c.saw('page after signing: ' + (await accept(w.p, 'Somebody Else')).slice(0, 120)); await sleep(20000); } } return open; } finally { await w.close(); } };
await T.step(10, async c => {
  await quote(c, 'gone', N.withdrawn, 7, {}); await share(c, 'gone');
  if ((await api.get('Orders', S.gone, ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.gone); c.saved('Cancel', await ems.press('Cancel')); } await c.until('Orders', S.gone, {'Status': 'Cancelled'}, 90);
  S.goneOpen = await visit(c, S.gone, S.goneNo, '10-cancelled'); await c.rec('Orders', S.gone, {'Status': 'Cancelled', 'Signed On': ''});
}, {limit: 240});
await T.step(11, async c => {
  await quote(c, 'short', N.shortened, 7, {}); await share(c, 'short');
  if ((await api.get('Orders', S.short, ['Expiration'])).Expiration !== T.day(-1)) c.saved('Expiration set to yesterday', await ems.edit('Orders', S.short, {'Expiration': T.day(-1)})); await c.until('Orders', S.short, {'Expiration': T.day(-1)}, 30);
  await sleep(6000); await ems.reload(); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Share for Signature is gone', !b.includes('Share for Signature'), b.join(', ')); c.saw('link still on the record: ' + !!(await api.get('Orders', S.short, ['Signing Link']))['Signing Link']);
  const open = await visit(c, S.short, S.shortNo, '11-expired'); c.ok('the page takes no signature any more', !open, open ? 'Accept & Sign is still offered' : 'not offered'); await c.rec('Orders', S.short, {'Status': 'Quotation'});
}, {limit: 240});
