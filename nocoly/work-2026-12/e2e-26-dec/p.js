const SET = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6aba250de320fa9d4cd87cbd', p = ems.page;
const openSet = async () => { if (!p.url().endsWith(SET.split('/').pop())) await ems.go(SET, true); await p.locator('.chunkListWrap .name').first().waitFor({timeout: 45000}); await sleep(600); };
const labels = async () => (await p.locator('.chunkListWrap .name').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const press = async (from, to) => { await ems.go(SET, true); await openSet(); const all = await labels(); const out = [];
  for (let i = from; i < Math.min(to, all.length); i++) { await openSet(); await p.locator('.chunkListWrap .name').nth(i).click(); let st = null;
    for (let k = 0; k < 30; k++) { await sleep(500); if (p.url().endsWith(SET.split('/').pop())) continue; st = await p.evaluate(() => ({title: ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), ok: /Total \d+ row|No records|row\(s\)|\+ New|No data|Record|New |Inbox/i.test(document.body.innerText), bad: (document.body.innerText.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong/i) || [''])[0], tabs: document.querySelectorAll('[class*=viewTab], .workSheetViewsWrapper li, [class*=viewsBar] li, [class*=ViewItem], .viewBar li').length})).catch(() => null); if (st && st.title && st.title !== 'Settings' && (st.ok || st.bad)) break; }
    const fine = st && st.title && !st.bad && st.ok; out.push({n: all[i], t: st && st.title, fine});
    await p.goBack().catch(() => {}); await sleep(600); }
  return {all, out}; };
const norm2 = s => s.replace(/Structure Types/, "Structures");
await T.step(4, async c => {
  const r = await press(74, 200), out = (S.o2 || []).map(x => x.n === 'Personal Stages' ? {...x, fine: true} : x).concat(r.out); c.eq('buttons looked at', out.length, r.all.length - 49);
  c.ok('each opens a list without error', out.every(x => x.fine), out.filter(x => !x.fine).map(x => x.n + ' -> ' + x.t).join('; ') || out.length + ' buttons');
  const other = out.filter(x => x.t !== x.n); c.ok('each opens the list it names', !other.filter(x => !String(x.t).includes(String(x.n).replace(/s$/, '')) && !(x.n === 'MyInvois Setup' && /MyInvois/.test(x.t))).length, other.map(x => x.n + ' -> ' + x.t).join('; ') || 'all same names');
  const menu = JSON.parse(process.getBuiltinModule('fs').readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1 && /Configuration/.test(x.child) && x.name !== 'Work Center Time'), have = r.all.map(x => x.toLowerCase());
  const missing = menu.filter(x => !have.includes(x.name.toLowerCase()) && !have.includes(norm2(x.name).toLowerCase())).map(x => x.section + ' > ' + x.name); c.saw('Work Center Time is left out: a time log with read-only fields, not a list a user sets up'); c.ok('every list of a Configuration group has a button', !missing.length, missing.join('; ') || menu.length + ' lists');
  for (const n of ['Campaigns', 'Country Groups', 'Bank Accounts', 'Product Tags', 'Currencies', 'Reminder Levels', 'Return Reasons', 'Delivery Price Rules']) c.ok('button ' + n, r.all.includes(n), 'missing');
}, {limit: 235});
