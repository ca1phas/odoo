globalThis.actA = async (id, vals) => { await ems.open('Applicants',id,'All Applications'); await ems.press('Schedule Activity',{confirm:false}); await ems.page.waitForTimeout(1500);
 const r=ems.page.locator('.workSheetNewRecord .editingBar').filter({hasText:/Clear/}).last(); if (await r.count() && await ems.inside(r)) { await r.getByText(/^Clear$/).click(); await ems.page.waitForTimeout(1000); }
 ems.cur=L.wsMeta('Activities'); const back=await ems.fill(vals); await ems.page.waitForTimeout(500); const x=await ems.submit(); return {ok:x.ok,rowId:x.rowId,errors:x.errors,back}; };
