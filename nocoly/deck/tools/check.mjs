#!/usr/bin/env node
// Opens every action of every module on the live app, in every view, and the first record of each: lists errors, empty
// screens, missing fields and slow ones. It only looks; it presses nothing that writes.
//   node tools/check.mjs [--module crm] [--action pipeline] [--no-form] [--shots <folder>] [--port 3000] [--daemon 9329]
// --port   the page comes from a running `mdye start`; without it (or with `dist`) dist/bundle.js is served (build first)
// --daemon uses the browser that is open already under that port (uat/e <tag>) instead of starting one
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

process.removeAllListeners('warning'); process.on('warning', () => {});
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const args = process.argv.slice(2); const opt = (n) => { const i = args.indexOf('--' + n); return i < 0 ? '' : args[i + 1] || 'yes'; };
const meta = JSON.parse(fs.readFileSync(path.join(root, 'mdye.json'))); const [ws, view] = meta.id.split('-'); const host = new URL(meta.webui).origin; const url = `${host}/worksheet/${ws}/view/${view}`;

// runs in Node beside the page, here or in the open browser
async function visit(page, o) {
  const frame = () => page.frames().find((f) => /widgetview/.test(f.url())); const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const quiet = async (max = 25000) => { const t0 = Date.now(); await nap(250); while (Date.now() - t0 < max) { const n = await frame().evaluate(() => document.querySelectorAll('.dk-bone, .dk-spin, .busy, .dk-chart:not(:has(svg))').length).catch(() => 1); if (!n) return Date.now() - t0; await nap(120); } return max; };
  if (o.start) {
    await page.goto(o.host + '/favicon.ico').catch(() => {}); await page.evaluate(([k, v]) => localStorage.setItem(k, v), ['customViewDebugUrl_' + o.view, o.bundle]); await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(o.url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.waitForSelector('iframe[src*=widgetview]', { timeout: 60000 }); await page.addStyleTag({ content: 'iframe[src*=widgetview]{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:600!important}' });
    for (let i = 0; i < 100; i++) { if (frame() && await frame().evaluate(() => !!window.__deck).catch(() => false)) break; await nap(300); } await quiet();
    return frame().evaluate(() => Object.fromEntries(Object.entries(window.__deck.modules).map(([k, m]) => [k, { name: m.name, hidden: !!m.hidden, windows: Object.keys(m.actions).filter((a) => m.actions[a].open === 'window'), actions: Object.fromEntries(Object.entries(m.actions).map(([a, x]) => [a, x.views || (x.dash ? ['dash'] : ['list'])])) }])));
  }
  const f = frame(); const say = () => f.evaluate(() => ({ problem: [...document.querySelectorAll('.dk-main .dk-empty')].filter((e) => !e.querySelector('.dk-face')).map((e) => e.innerText.replace(/\n+/g, ' ')).join(' / '), empty: (document.querySelector('.dk-main > .dk-body > .dk-empty .dk-face ~ h3, .dk-report .dk-empty h3') || {}).innerText || '', n: document.querySelectorAll('.dk-row, .dk-group, .dk-card:not(.ghost), .dk-bcard, .dk-ev, .hit, .dk-pivot tbody tr').length, errors: window.__deckErrors.splice(0), missing: window.__deck.missing() }));
  if (o.module) { await f.evaluate((m) => { if (window.__deck.module !== m) window.__deck.openModule(m); }, o.module); }
  if (o.form) { for (let i = 0; i < 3; i++) { await f.evaluate((n) => { const g = document.querySelector('.dk-group.l' + n); if (g && !document.querySelector('.dk-row, .dk-card:not(.ghost)')) g.click(); }, i); await nap(150); } const has = await f.evaluate(() => { const e = document.querySelector('.dk-row, .dk-card:not(.ghost)'); if (e) (e.querySelector('.dk-card-h, td.first') || e).click(); return !!e; }); if (!has) return null; const ms = await quiet(); await nap(300); const isForm = await f.evaluate(() => !!document.querySelector('.dk-formwrap')); if (!isForm) return null; const tabs = await f.evaluate(() => document.querySelectorAll('.dk-tabs button').length); for (let i = 1; i < tabs; i++) { await f.evaluate((n) => document.querySelectorAll('.dk-tabs button')[n].click(), i); await quiet(); } if (o.shot) { await f.evaluate(() => { const t = document.querySelector('.dk-tabs button'); if (t) t.click(); }); await quiet(); await page.screenshot({ path: o.shot, type: 'jpeg', quality: 75 }); } return { ms, ...(await say()), tabs }; }
  if (o.ref) await f.evaluate((r) => window.__deck.openMenu(r), o.ref); else { const ok = await f.evaluate((t) => { const b = document.querySelector(`.dk-switch button[title="${t}"]`); if (b) b.click(); return !!b; }, o.title); if (!ok) return { ms: 0, problem: 'no button for this view', errors: [], missing: [], n: 0 }; }
  const ms = await quiet(); const r = { ms, ...(await say()) }; if (o.shot) await page.screenshot({ path: o.shot, type: 'jpeg', quality: 75 }); return r;
}
const TITLE = { list: 'List', kanban: 'Kanban', calendar: 'Calendar', graph: 'Graph', pivot: 'Pivot', cards: 'Overview', dash: 'Overview' };
let run; let close = async () => {}; const port = /^\d+$/.test(opt('port')) ? opt('port') : ''; let bundle = `http://localhost:${port}/bundle.js`;
if (!port) { const file = path.join(root, 'dist/bundle.js'); if (!fs.existsSync(file)) { console.error('Build first: dist/bundle.js is not there.'); process.exit(1); } const s = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'application/javascript', 'access-control-allow-origin': '*' }); fs.createReadStream(file).pipe(r); }).listen(0); await new Promise((r) => s.on('listening', r)); bundle = `http://localhost:${s.address().port}/bundle.js`; close = async () => s.close(); }
if (opt('daemon')) run = async (o) => { const r = await fetch(`http://127.0.0.1:${opt('daemon')}/`, { method: 'POST', headers: { 'x-limit': '150' }, body: `const visit = ${visit.toString()}; return visit(page, ${JSON.stringify(o)});` }); const j = await r.json(); if (j.error) throw new Error(j.error); return j.result; };
else { const need = createRequire(import.meta.url); const pw = ['playwright', '/opt/node-tools/node_modules/playwright'].map((p) => { try { return need(p); } catch (e) { return null; } }).find(Boolean); if (!pw) { console.error('Playwright is not installed here.'); process.exit(1); } const b = await pw.chromium.launch({ args: ['--disable-dev-shm-usage'] }); const c = await b.newContext({ locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur' }); await c.addCookies([{ name: 'i18n_langtag', value: 'en', domain: '.' + new URL(host).hostname.replace(/^www\./, ''), path: '/' }]); const page = await c.newPage(); const shut = close; close = async () => { await b.close(); await shut(); }; run = (o) => visit(page, o); }

const mods = await run({ start: true, host, url, view, bundle }); const bad = []; let done = 0; const shots = opt('shots'); if (shots) fs.mkdirSync(shots, { recursive: true });
const line = (what, r) => { done += 1; const faults = [r.problem, ...r.errors].filter(Boolean); if (faults.length) bad.push(`${what}: ${faults.join(' | ')}`); console.log(`${faults.length ? 'FAULT' : r.ms > 5000 ? 'slow ' : r.empty ? 'empty' : 'ok   '} ${what.padEnd(44)} ${String(r.ms).padStart(5)} ms  ${r.n}${r.empty ? '  ' + r.empty : ''}${faults.length ? '  ' + faults.join(' | ').slice(0, 220) : ''}`); return r; };
let missing = [];
for (const [mk, m] of Object.entries(mods)) {
  if (opt('module') && opt('module') !== mk) continue; const front = m.hidden ? Object.keys(mods).find((k) => !mods[k].hidden) : mk;
  for (const [key, views] of Object.entries(m.actions)) {
    if (opt('action') && opt('action') !== key) continue; const at = `${mk}.${key}`; const pic = (v) => (shots ? path.join(shots, `${at}-${v}.jpg`) : '');
    try {
      let r = line(`${at} ${views[0]}`, await run({ module: front, ref: at, shot: pic(views[0]) })); missing = r.missing;
      for (const v of views.slice(1).filter((x) => x !== 'form')) r = line(`${at} ${v}`, await run({ title: TITLE[v], shot: pic(v) }));
      if (!args.includes('--no-form') && !m.windows.includes(key) && views.some((v) => v === 'list' || v === 'kanban')) { /* the app's own window would stay over the next pictures */ const v = views.includes('list') ? 'list' : 'kanban'; await run({ ref: at }); if (views.length > 1) await run({ title: TITLE[v] }); const x = await run({ form: true, shot: pic('form') }); if (x) { line(`${at} form (${x.tabs} tabs)`, x); missing = x.missing; } }
    } catch (e) { bad.push(`${at}: ${e.message}`); console.log(`FAULT ${at}  ${e.message.slice(0, 200)}`); }
  }
}
await close(); if (missing.length) console.log('\nFields of the module files this user does not have:\n  ' + missing.join('\n  ')); console.log(`\n${done} screens, ${bad.length} with a fault.`); if (bad.length) { console.log(bad.map((b) => '  ' + b).join('\n')); process.exitCode = 1; }
