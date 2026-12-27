// two windows at the same moment: own helper of lane financer (from E2E-NEW-12)
const N = S.names, O = 'Orders', INV = 'Invoices', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const ids = async (ws, id, table) => (await api.related(ws, id, table, [])).map(x => x._rowid), status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const said = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// late = how many milliseconds the second window presses after the first
const together = async (two, a, b, late = 0) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); if (i && late) await sleep(late); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const pair = async (two, ws, id, view, name, win, late = 0) => { await Promise.all([ems.open(ws, id, view), two.open(ws, id, view)]); let x;
  if (win) { for (const e of [ems, two]) { await e.press(name, {confirm: false}); await win(e); } x = await together(two, () => ems.submit(), () => two.submit(), late); } else x = await together(two, () => ems.press(name), () => two.press(name), late);
  log(`${name} on ${ws}: ${x.gap} ms apart: A ${said(x.r[0])} / B ${said(x.r[1])}`); };
