globalThis.T1='Activities To Create';
globalThis.B1 = async (name, assign='Default User', early=false) => {
  await H.new('Activity Plans'); await ems.fill({'Plan Name':name});
  const { loc } = await ems.item(T1); await loc.locator('.addRowByLine').first().click(); await sleep(600);
  await H.text(T1,0,'Summary','TEST UAT CRM step'); await H.cell(T1,0,'Activity Type','To-Do');
  if (assign) await H.cell(T1,0,'Assignment',assign);
  if (early) await H.cell(T1,0,'Assigned To');
  await H.cell(T1,0,'Interval',1);
  let r = await ems.submit(); log(early?'person at once':'no person', r.ok, r.rowId, r.errors, r.messages); return r; };
globalThis.B1b = async (person=true) => { if (person) log('cell', await H.cell(T1,0,'Assigned To').catch(e=>'ERR '+e.message)); 
  const r = await ems.submit(); log('again', r.ok, r.rowId, r.errors, r.messages); log((await ems.rows(T1).catch(()=>''))); await ems.shot('b1-end'); return r; };
