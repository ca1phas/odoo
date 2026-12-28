// The customer who opens an offer by its signing link (E2E-NEW-31, 28 Dec 2026): a browser window that has never seen the app.
//   const {signer} = process.mainModule.require(path.join(L.ROOT, 'lib/signer.js'))(ems, api, L, T);
//   const w = await signer(orderId);     w.p the page · w.text() what it says (the owner's address is masked) · w.offers() is there a place to sign? · w.press() Accept & Sign, answers what the page says · w.calls what the page sent · w.close()
//   await w.sign('Nurul Huda')           types the name, draws, presses Accept & Sign. '' = the signature is stored and the page was sent; else why the drawing could not be stored (nothing was sent then)
// The connection of a cloud session replaces the header that the file store needs: the same picture with the same permission goes as a form, as in lib/ems.js (proven on S01112, 28 Dec, 14:46: signed, confirmed by itself). The link is never printed.
module.exports = (ems, api, L, T) => {
  const { sleep } = L, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]').replace(/https?:\/\/\S+/g, '[link]');
  async function signer(id) {
    const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; if (!link) throw new Error('the order has no Signing Link');
    const g = await ems.browser.newContext({ viewport: { width: 1200, height: 1500 }, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur' }), p = await g.newPage(); p.setDefaultTimeout(15000);
    const w = { p, calls: [], up: '', text: async () => mask(await p.locator('body').innerText()), offers: async () => (await p.getByText('Add Signature', { exact: true }).filter({ visible: true }).count()) > 0, close: () => g.close().catch(() => {}) };
    await g.route(/\/putb64\//, async route => {
      const r = route.request(), h = await r.allHeaders(), url = r.url(), k = (url.match(/\/key\/([^/?]+)/) || [])[1], form = { token: String(h.authorization || '').replace(/^UpToken\s+/i, ''), file: { name: 'signature.png', mimeType: 'image/png', buffer: Buffer.from(r.postData() || '', 'base64') } };
      if (k) form.key = Buffer.from(k.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
      const a = await g.request.post(url.split('/putb64')[0], { multipart: form }), t = await a.text(); w.up = `${a.status()} ${t.replace(/\s+/g, ' ').slice(0, 60)}`; await route.fulfill({ status: a.status(), headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: t });
    });
    p.on('response', async r => { if (/(submit|pass|SubmitWorkItem|getWorkItem|AddWorksheetRow|UpdateWorksheetRow|instance)/i.test(r.url()) && r.request().method() === 'POST') { let b = ''; try { b = (await r.text()).slice(0, 200); } catch (e) {} w.calls.push(`${r.status()} ${r.url().replace(/^https:\/\//, '').replace(/[0-9a-f]{20,}/g, '…').slice(0, 90)} ${b}`); } });
    await p.goto(link, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.locator('.customFormItem, .Font17, .Font20').first().waitFor({ timeout: 40000 }).catch(() => {}); await sleep(5000);
    const seen = async ms => { const s = new Set(); for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(200)) for (const m of await p.locator('.hap-message-notice:visible, .ant-message-notice:visible, .alertDialog:visible, .hap-modal:visible, .customFormErrorMessage:visible, .customFormItemError:visible, [class*=rrorMessage]:visible').allInnerTexts().catch(() => [])) if (m.trim()) s.add(mask(m).trim().slice(0, 160)); return [...s]; };
    w.press = async (ms = 5000) => { await p.getByText('Accept & Sign', { exact: true }).last().click(); return seen(ms); };
    w.sign = async name => {
      const it = p.locator('.customFormItem').filter({ hasText: 'Signed By' }).first(), b = await it.locator('.customFormControlBox, input, textarea').first().boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(700); await p.keyboard.type(name); await p.keyboard.press('Tab'); await sleep(800);      // the box opens for typing on a click at its place
      if (!mask(await it.innerText()).includes(name)) return 'the name could not be typed';
      await p.getByText('Add Signature', { exact: true }).click(); const cv = p.locator('canvas:visible').last(); await cv.waitFor({ timeout: 10000 }); await sleep(500); const c = await cv.boundingBox(), y = c.y + c.height / 2; await p.mouse.move(c.x + 40, y); await p.mouse.down();
      for (const [dx, dy] of [[70, -30], [90, 25], [120, -25], [150, 20], [190, -10], [230, 5]]) await p.mouse.move(c.x + dx, y + dy, { steps: 6 }); await p.mouse.up(); await sleep(400); await p.getByText(/^\s*Confirm\s*$/).last().click(); for (let i = 0; i < 60 && !w.up; i++) await sleep(250);
      if (!/^200/.test(w.up)) return `the drawing could not be stored: ${w.up || 'no answer'}`; await sleep(6000); w.said = (await w.press(6000)).join(' · ') || (await w.text()).slice(0, 200); return '';
    };
    return w;
  }
  return { signer, mask };
};
