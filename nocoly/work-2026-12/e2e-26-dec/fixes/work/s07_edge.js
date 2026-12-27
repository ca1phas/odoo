const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0) + 's', NO = 'S01369', made = [];
for (let k = 0; k < 2; k++) { try {
  await ems.list('Orders', 'Quotations & Orders'); await ems.listRows(NO); const cell = ems.page.getByText(NO, {exact: true}).last(); const b = await cell.boundingBox(); await ems.page.mouse.move(b.x + 10, b.y + b.height / 2); await sleep(400); await ems.page.mouse.click(b.x - 72, b.y + b.height / 2); await sleep(1200);
  const item = ems.page.locator('li:visible, .MenuItem:visible, [role=menuitem]:visible').filter({hasText: /^\s*Recreate\s*$/}).first(); if (!(await item.count())) { log(at(), 'no Recreate in the menu'); continue; }
  await item.click(); await ems.idle(1500, 8000); await sleep(1500); while (new Date().getSeconds() !== 55 + k) await sleep(100); const r = await ems.submit(); made.push(r.rowId); log(at(), 'copy', r.rowId, (r.errors || []).join(' ')); } catch (e) { log(at(), 'ERR', String(e.message).slice(0, 160)); } }
