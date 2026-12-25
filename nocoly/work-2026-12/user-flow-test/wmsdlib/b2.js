globalThis.actA = async (id, vals) => { await ems.open('Applicants',id,'All Applications'); await ems.press('Schedule Activity',{confirm:false}); await ems.page.waitForTimeout(1500);
 const r=ems.page.locator('.workSheetNewRecord .editingBar').filter({hasText:/Clear/}).last(); if (await r.count() && await ems.inside(r)) { await r.getByText(/^Clear$/).click(); await ems.page.waitForTimeout(1000); }
 ems.cur=L.wsMeta('Activities'); const back=await ems.fill(vals); await ems.page.waitForTimeout(500); const x=await ems.submit(); return {ok:x.ok,rowId:x.rowId,errors:x.errors,back}; };
globalThis.btnA = async (ws,id,btn,vals,view) => { await ems.open(ws,id,view); await ems.press(btn,{confirm:false}); await ems.page.waitForTimeout(1500);
 const r=ems.page.locator('.workSheetNewRecord .editingBar').filter({hasText:/Clear/}).last(); if (await r.count() && await ems.inside(r)) { await r.getByText(/^Clear$/).click(); await ems.page.waitForTimeout(1000); }
 ems.cur=L.wsMeta('Activities'); const back=await ems.fill(vals); await ems.page.waitForTimeout(500); const x=await ems.submit(); return JSON.stringify({ok:x.ok,rowId:x.rowId,errors:x.errors,back}).slice(0,350); };
const N='b9682a2d-526c-4e0a-8e05-b0d4115af726'; const nx=async(l)=>log(l, (await api.get('Applicants',N,['Next Interview']))['Next Interview']);
log(await btnA('Applicants',N,'Schedule Activity',{'Activity Types':'To-Do','Summary':'TEST UAT HR V2 todo','Due Date':'2026-12-30'},'All Applications'));
await ems.page.waitForTimeout(14000); await nx('after to-do');
log(await btnA('Applicants',N,'Schedule Activity',{'Activity Types':'Meeting','Summary':'TEST UAT HR V2 meet'},'All Applications').catch(e=>String(e).slice(0,250)));
