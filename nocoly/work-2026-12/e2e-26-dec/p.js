const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
{ const r = await visit(six.slice(S.i6 || 0), 200); S.bad6 = (S.bad6 || []).concat(r.bad); S.i6 = (S.i6 || 0) + r.n; log(`menu 6: ${S.i6} of ${six.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }
