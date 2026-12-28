const fs = process.getBuiltinModule('fs'), F = '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr/state.json';
const M = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}, keep = () => fs.writeFileSync(F, JSON.stringify(M, null, 1));
const NM = x => 'TEST 26DEC SALR ' + x, day = n => new Date(Date.now() + 8 * 3600e3 + n * 864e5).toISOString().slice(0, 10), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const get1 = async (ws, id, f) => (await api.get(ws, id, [f]))[f];
const mk = async (key, ws, vals, view) => { if (M[key]) return M[key]; const r = await ems.create(ws, vals, view || ws); if (!r.rowId) throw new Error(key + ' not saved: ' + JSON.stringify(r).slice(0, 300)); M[key] = r.rowId; keep(); return r.rowId; };
const quote = async (key, vals, lines) => { if (M[key]) return M[key]; await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill(vals); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); if (!r.rowId) throw new Error(key + ' not saved: ' + JSON.stringify(r).slice(0, 300)); M[key] = r.rowId; keep(); return r.rowId; };
const press = async (ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); return p.error ? 'ERROR ' + p.error : (p.ok === false ? 'NOT OK ' + JSON.stringify(p).slice(0, 200) : 'ok ' + (p.messages || []).join(' ').slice(0, 140)); };
// the customer's browser: a fresh window without a login on the signing link of an order
const visitor = async (link, shot) => { const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.sent = [];
  p.on('response', async r => { if (/UpdateWorksheetRow|AddWorksheetRow|EditRow|SubmitLink|PublicWork/i.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 200); } catch (e) {} p.sent.push(r.url().split('?')[0].split('/').slice(-2).join('/') + ' ' + (r.request().postData() || '').slice(0, 600) + ' → ' + b); } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem').first().waitFor({timeout: 25000}).catch(() => {}); await sleep(5000);
  const body = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' '); if (shot) await p.screenshot({path: `/tmp/claude-0/s/540252497051/scratchpad/uft/shots/salesr-${shot}.jpg`, type: 'jpeg', quality: 50}).catch(() => {});
  return {p, body, close: () => g.close().catch(() => {})}; };
