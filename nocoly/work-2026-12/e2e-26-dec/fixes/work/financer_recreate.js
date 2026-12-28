// Recreate from the menu of a row.   JOBS: [worksheet, view, record id, text to search, {fields to change}, [fields to read]]
const readR = async (ws, id, f) => JSON.stringify(Object.fromEntries(Object.entries(await api.get(ws, id, f)).filter(([k]) => k !== '_rowid')));
for (const [ws, view, id, text, fill, read] of JOBS) { try {
  await ems.list(ws, view); await ems.listRows(text); const p = ems.page, h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(1100);
  const all = p.locator('.hap-dropdown:visible li[role=menuitem], .hap-menu:visible li, .ming.Menu:visible .MenuItem'), it = all.filter({hasText: /^\s*Recreate\s*$/}).last(); if (!(await it.count())) { log(ws, 'no Recreate in', (await all.allInnerTexts()).join(' | ').slice(0, 260)); await p.keyboard.press('Escape'); continue; }
  await it.click(); await ems.idle(1500, 9000); await sleep(2500); if (fill) await ems.fill(fill); const r = await ems.submit(); log(ws, 'submitted', r.ok, r.rowId, (r.errors || []).join(' ').slice(0, 200)); if (r.rowId) { await sleep(20000); log(ws, 'new', await readR(ws, r.rowId, read)); }
} catch (e) { log(ws, 'ERROR', String(e.message || e).slice(0, 300)); await ems.shot('recreate').catch(() => {}); await ems.cancelNew().catch(() => {}); } }
