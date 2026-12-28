const SET = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6aba250de320fa9d4cd87cbd', p = ems.page;
const openSet = async () => { if (!p.url().endsWith(SET.split('/').pop())) await ems.go(SET, true); await p.locator('.chunkListWrap .name').first().waitFor({timeout: 45000}); await sleep(600); };
const labels = async () => (await p.locator('.chunkListWrap .name').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const press = async (from, to) => { await ems.go(SET, true); await openSet(); const all = await labels(); const out = [];
  for (let i = from; i < Math.min(to, all.length); i++) { await openSet(); await p.locator('.chunkListWrap .name').nth(i).click(); let st = null;
    for (let k = 0; k < 30; k++) { await sleep(500); if (p.url().endsWith(SET.split('/').pop())) continue; st = await p.evaluate(() => ({title: ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), ok: /Total \d+ row|No records|row\(s\)|\+ New|No data|Record|New |Inbox/i.test(document.body.innerText), bad: (document.body.innerText.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong/i) || [''])[0], tabs: document.querySelectorAll('[class*=viewTab], .workSheetViewsWrapper li, [class*=viewsBar] li, [class*=ViewItem], .viewBar li').length})).catch(() => null); if (st && st.title && st.title !== 'Settings' && (st.ok || st.bad)) break; }
    const fine = st && st.title && !st.bad && st.ok; out.push({n: all[i], t: st && st.title, fine});
    await p.goBack().catch(() => {}); await sleep(600); }
  return {all, out}; };
