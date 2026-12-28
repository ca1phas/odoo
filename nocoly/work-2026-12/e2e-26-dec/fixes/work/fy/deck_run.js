const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
// press a button on the open form; what the page shows from then on: [seconds, status, busy, buttons]
const watch = async (name, want, secs = 45) => {
  const f = Deck.frame(); await Deck.press(name); await sleep(300); const d = await Deck.dialog(); let t0 = Date.now(); if (d) { await f.locator('.dk-dialog button:visible').filter({hasNotText: /^\s*(Discard|Close|Back|No|Cancel)\s*$/}).last().click(); t0 = Date.now(); }
  const seen = []; let last = '', got = null, free = null; while (Date.now() - t0 < secs * 1000) { const x = await f.evaluate(() => { const on = document.querySelector('.dk-steps .dk-step.on'), w = document.querySelector('.dk-working'); return {on: on ? on.innerText.trim() : '', busy: w ? w.innerText.trim() : '', btn: [...document.querySelectorAll('.dk-acts button')].filter(e => e.offsetWidth).map(e => e.innerText.trim()).join('|')}; }).catch(() => ({on: '?', busy: '', btn: ''}));
    const s = (Date.now() - t0) / 1000, k = JSON.stringify([x.on, x.busy, x.btn]); if (k !== last) { seen.push(`${s.toFixed(1)}s ${x.on}${x.busy ? ' [' + x.busy + ']' : ' (' + x.btn.slice(0, 70) + ')'}`); last = k; }
    if (got === null && x.on === want) got = s; if (got !== null && free === null && !x.busy) free = s; if (got !== null && free !== null && s > free + 2) break; await sleep(400); }
  return {got, free, seen}; };
const R = JSON.parse(process.mainModule.require('fs').readFileSync(L.ROOT + '/fixes/work/fy/reps.json')).slice(0, 5); const out = [];
await view('Repairs'); await Deck.go('Orders').catch(() => {}); await sleep(1500);
for (const [id, ref] of R) { await Deck.clear().catch(() => {}); await Deck.search(ref); await Deck.openRow(ref); const b = await Deck.form(); const w = await watch('Cancel Repair', 'Cancelled'); const st = (await api.get('Repair Orders', id, ['Status'])).Status; out.push(`${ref} was ${b.on}: page shows Cancelled after ${w.got} s, buttons back after ${w.free} s; stored ${st}; ${w.seen.join(' > ')}`); await Deck.go('Orders').catch(() => {}); await sleep(800); }
return out.join('\n') + '\nerrors: ' + (await Deck.errors());
