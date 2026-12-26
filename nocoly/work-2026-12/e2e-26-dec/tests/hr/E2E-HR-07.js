// ═══ part 1


// ═══ part 2
// ═══ part 2
const B = T.from('E2E-HR-02').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const wfSaid = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 900);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(7, async c => {
  if ((await status('Time Off', T.need('mar'))) !== 'Cancelled') { await ems.open('Time Off', S.mar, 'All'); const p = await press(c, 'Cancel', {fill: {'Reason': N.trip}}); c.has('asks first', String(p.window || ''), 'Cancel this time off?'); }
  await c.until('Time Off', S.mar, {'Status': 'Cancelled', 'Reason Given': N.trip}, 90);
  await poll(lines, v => v === '04-06/8 04-07/8', 90); c.eq('timesheet lines', await lines(), '04-06/8 04-07/8');
  await c.until('Allocations', T.need('alloc'), {'Time off Taken': 2}, 90);
  await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
  await ems.open('Time Off', S.mar, 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq('no button', b.join(','), '');
  await ems.page.locator('.recordHeader [class*=icon-more]:visible').last().click(); await sleep(1500); const m = (await ems.page.locator('.hap-dropdown:visible, .ming.Menu:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' '); log('menu: ' + m); c.ok('no Delete', !!m && !/Delete/.test(m), m); await ems.page.keyboard.press('Escape');
}, {limit: 280});
await T.step(8, async c => {
  if (!S.again) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': '2027-03-08', 'Request End Date': '2027-03-09'}); const r = await ems.submit(); c.saved('request again', r); S.again = r.rowId; }
  if ((await status('Time Off', T.need('again'))) !== 'Cancelled') {
    await c.until('Time Off', S.again, {'Status': 'To Approve', 'Duration (Days)': 2}, 90); await balance(c, '10 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027'); await sleep(6000);
    await ems.open('Time Off', S.again, 'All'); await press(c, 'Cancel', {fill: {'Reason': N.trip}});
  }
  await c.until('Time Off', S.again, {'Status': 'Cancelled'}, 90); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(9, async c => {
  if (!S.al2) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 5}); const r = await ems.submit(); c.saved('allocation 5', r); S.al2 = r.rowId; }
  await c.until('Allocations', T.need('al2'), {'Status': v => /To Approve|Refused/.test(v)}, 90);
  if ((await status('Allocations', S.al2)) === 'To Approve') { await sleep(6000); await ems.open('Allocations', S.al2, 'All'); const p = await press(c, 'Refuse'); c.has('asks first', String(p.window || ''), 'Refuse this allocation?'); }
  await c.until('Allocations', S.al2, {'Status': 'Refused'}, 90);
  await ems.open('Allocations', S.al2, 'All'); c.eq('no button', (await ems.buttons()).filter(x => x.enabled).map(x => x.name).join(','), '');
  await sleep(8000); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(10, async c => {
  const r = await ems.edit('Allocations', T.need('alloc'), {'Number of Days': 1}, 'All'); c.refused('1 day', r, /cannot reduce the duration below the duration of leaves already taken/i); await ems.discard().catch(() => {});
  await sleep(5000); await c.rec('Allocations', S.alloc, {'Number of Days': 14, 'Status': 'Approved'});
  c.saved('16', await ems.edit('Allocations', S.alloc, {'Number of Days': 16}, 'All')); await balance(c, '14 of 16 days left, to be taken by 31 Dec 2027');
  c.saved('14', await ems.edit('Allocations', S.alloc, {'Number of Days': 14}, 'All')); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(11, async c => {
  await sleep(6000); const since = nowS(); await ems.open('Allocations', T.need('alloc'), 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
  c.ok('Refuse offered', b.includes('Refuse'), b.join()); const p = await ems.press('Refuse'); await sleep(15000);
  let said = [...(p.messages || []), ...(p.errors || [])].join(' | '); log('press: ' + said.slice(0, 200) + ' / ' + String(p.window || '').slice(0, 100));
  if (!/approved/i.test(said)) said += ' ' + wfSaid('6b203434406cffbe8aa832ca', since, B.type) + wfSaid('6b2034399f49f7a967ff405e', since, B.type);
  c.ok('message says why', /approved time off|taken/i.test(said), said.slice(0, 500));
  await c.rec('Allocations', S.alloc, {'Status': 'Approved', 'Number of Days': 14}); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(12, async c => {
  const type = T.from('E2E-HR-02').type; await c.rec('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))});
  const since = nowS(); c.saved('untick', await ems.edit('Time Off Types', type, {'Requires allocation': 'off'}, 'All'));
  await c.until('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))}, 90); await sleep(8000);
  const s = wfSaid('6b2c9f4cf628c04aa34ac4dc', since, B.type); c.saw('the flow words it "once leaves of that type have been taken"; the app says "once time off of that type has been asked for", the same refusal in plain words'); c.ok('message', /allocation requirement of a time off type cannot be changed once/i.test(s), s.slice(0, 500));
}, {limit: 240});

// ═══ part 3
const B = T.from('E2E-HR-02').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const wfSaid = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 900);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(7, async c => {
  if ((await status('Time Off', T.need('mar'))) !== 'Cancelled') { await ems.open('Time Off', S.mar, 'All'); const p = await press(c, 'Cancel', {fill: {'Reason': N.trip}}); c.has('asks first', String(p.window || ''), 'Cancel this time off?'); }
  await c.until('Time Off', S.mar, {'Status': 'Cancelled', 'Reason Given': N.trip}, 90);
  await poll(lines, v => v === '04-06/8 04-07/8', 90); c.eq('timesheet lines', await lines(), '04-06/8 04-07/8');
  await c.until('Allocations', T.need('alloc'), {'Time off Taken': 2}, 90);
  await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
  await ems.open('Time Off', S.mar, 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq('no button', b.join(','), '');
  await ems.page.locator('.recordHeader [class*=icon-more]:visible').last().click(); await sleep(1500); const m = (await ems.page.locator('.hap-dropdown:visible, .ming.Menu:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' '); log('menu: ' + m); c.ok('no Delete', !!m && !/Delete/.test(m), m); await ems.page.keyboard.press('Escape');
}, {limit: 280});
await T.step(8, async c => {
  if (!S.again) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': '2027-03-08', 'Request End Date': '2027-03-09'}); const r = await ems.submit(); c.saved('request again', r); S.again = r.rowId; }
  if ((await status('Time Off', T.need('again'))) !== 'Cancelled') {
    await c.until('Time Off', S.again, {'Status': 'To Approve', 'Duration (Days)': 2}, 90); await balance(c, '10 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027'); await sleep(6000);
    await ems.open('Time Off', S.again, 'All'); await press(c, 'Cancel', {fill: {'Reason': N.trip}});
  }
  await c.until('Time Off', S.again, {'Status': 'Cancelled'}, 90); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(9, async c => {
  if (!S.al2) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 5}); const r = await ems.submit(); c.saved('allocation 5', r); S.al2 = r.rowId; }
  await c.until('Allocations', T.need('al2'), {'Status': v => /To Approve|Refused/.test(v)}, 90);
  if ((await status('Allocations', S.al2)) === 'To Approve') { await sleep(6000); await ems.open('Allocations', S.al2, 'All'); const p = await press(c, 'Refuse'); c.has('asks first', String(p.window || ''), 'Refuse this allocation?'); }
  await c.until('Allocations', S.al2, {'Status': 'Refused'}, 90);
  await ems.open('Allocations', S.al2, 'All'); c.eq('no button', (await ems.buttons()).filter(x => x.enabled).map(x => x.name).join(','), '');
  await sleep(8000); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(10, async c => {
  const r = await ems.edit('Allocations', T.need('alloc'), {'Number of Days': 1}, 'All'); c.refused('1 day', r, /cannot reduce the duration below the duration of leaves already taken/i); await ems.discard().catch(() => {});
  await sleep(5000); await c.rec('Allocations', S.alloc, {'Number of Days': 14, 'Status': 'Approved'});
  c.saved('16', await ems.edit('Allocations', S.alloc, {'Number of Days': 16}, 'All')); await balance(c, '14 of 16 days left, to be taken by 31 Dec 2027');
  c.saved('14', await ems.edit('Allocations', S.alloc, {'Number of Days': 14}, 'All')); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(11, async c => {
  await sleep(6000); const since = nowS(); await ems.open('Allocations', T.need('alloc'), 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
  c.ok('Refuse offered', b.includes('Refuse'), b.join()); const p = await ems.press('Refuse'); await sleep(15000);
  let said = [...(p.messages || []), ...(p.errors || [])].join(' | '); log('press: ' + said.slice(0, 200) + ' / ' + String(p.window || '').slice(0, 100));
  if (!/approved/i.test(said)) said += ' ' + wfSaid('6b203434406cffbe8aa832ca', since, B.type) + wfSaid('6b2034399f49f7a967ff405e', since, B.type);
  c.ok('message says why', /approved time off|taken/i.test(said), said.slice(0, 500));
  await c.rec('Allocations', S.alloc, {'Status': 'Approved', 'Number of Days': 14}); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(12, async c => {
  const type = T.from('E2E-HR-02').type; await c.rec('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))});
  const since = nowS(); c.saved('untick', await ems.edit('Time Off Types', type, {'Requires allocation': 'off'}, 'All'));
  await c.until('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))}, 90); await sleep(8000);
  const s = wfSaid('6b2c9f4cf628c04aa34ac4dc', since, B.type); c.ok('message', /allocation requirement of a time off type cannot be changed once leaves of that type have been taken/i.test(s), s.slice(0, 500));
}, {limit: 240});

// ═══ part 4
const B = T.from('E2E-HR-02').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const wfSaid = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 900);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(7, async c => {
  if ((await status('Time Off', T.need('mar'))) !== 'Cancelled') { await ems.open('Time Off', S.mar, 'All'); const p = await press(c, 'Cancel', {fill: {'Reason': N.trip}}); c.has('asks first', String(p.window || ''), 'Cancel this time off?'); }
  await c.until('Time Off', S.mar, {'Status': 'Cancelled', 'Reason Given': N.trip}, 90);
  await poll(lines, v => v === '04-06/8 04-07/8', 90); c.eq('timesheet lines', await lines(), '04-06/8 04-07/8');
  await c.until('Allocations', T.need('alloc'), {'Time off Taken': 2}, 90);
  await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
  await ems.open('Time Off', S.mar, 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq('no button', b.join(','), '');
  await ems.page.locator('.recordHeader [class*=icon-more]:visible').last().click(); await sleep(1500); const m = (await ems.page.locator('.hap-dropdown:visible, .ming.Menu:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' '); log('menu: ' + m); c.ok('no Delete', !!m && !/Delete/.test(m), m); await ems.page.keyboard.press('Escape');
}, {limit: 280});
await T.step(8, async c => {
  if (!S.again) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': '2027-03-08', 'Request End Date': '2027-03-09'}); const r = await ems.submit(); c.saved('request again', r); S.again = r.rowId; }
  if ((await status('Time Off', T.need('again'))) !== 'Cancelled') {
    await c.until('Time Off', S.again, {'Status': 'To Approve', 'Duration (Days)': 2}, 90); await balance(c, '10 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027'); await sleep(6000);
    await ems.open('Time Off', S.again, 'All'); await press(c, 'Cancel', {fill: {'Reason': N.trip}});
  }
  await c.until('Time Off', S.again, {'Status': 'Cancelled'}, 90); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(9, async c => {
  if (!S.al2) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 5}); const r = await ems.submit(); c.saved('allocation 5', r); S.al2 = r.rowId; }
  await c.until('Allocations', T.need('al2'), {'Status': v => /To Approve|Refused/.test(v)}, 90);
  if ((await status('Allocations', S.al2)) === 'To Approve') { await sleep(6000); await ems.open('Allocations', S.al2, 'All'); const p = await press(c, 'Refuse'); c.has('asks first', String(p.window || ''), 'Refuse this allocation?'); }
  await c.until('Allocations', S.al2, {'Status': 'Refused'}, 90);
  await ems.open('Allocations', S.al2, 'All'); c.eq('no button', (await ems.buttons()).filter(x => x.enabled).map(x => x.name).join(','), '');
  await sleep(8000); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(10, async c => {
  const r = await ems.edit('Allocations', T.need('alloc'), {'Number of Days': 1}, 'All'); c.refused('1 day', r, /cannot reduce the duration below the duration of leaves already taken/i); await ems.discard().catch(() => {});
  await sleep(5000); await c.rec('Allocations', S.alloc, {'Number of Days': 14, 'Status': 'Approved'});
  c.saved('16', await ems.edit('Allocations', S.alloc, {'Number of Days': 16}, 'All')); await balance(c, '14 of 16 days left, to be taken by 31 Dec 2027');
  c.saved('14', await ems.edit('Allocations', S.alloc, {'Number of Days': 14}, 'All')); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(11, async c => {
  await sleep(6000); const since = nowS(); await ems.open('Allocations', T.need('alloc'), 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
  c.ok('Refuse offered', b.includes('Refuse'), b.join()); const p = await ems.press('Refuse'); await sleep(15000);
  let said = [...(p.messages || []), ...(p.errors || [])].join(' | '); log('press: ' + said.slice(0, 200) + ' / ' + String(p.window || '').slice(0, 100));
  if (!/approved/i.test(said)) said += ' ' + wfSaid('6b203434406cffbe8aa832ca', since, B.type) + wfSaid('6b2034399f49f7a967ff405e', since, B.type);
  c.ok('message says why', /approved time off|taken/i.test(said), said.slice(0, 500));
  await c.rec('Allocations', S.alloc, {'Status': 'Approved', 'Number of Days': 14}); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(12, async c => {
  const type = T.from('E2E-HR-02').type; await c.rec('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))});
  const since = nowS(); c.saved('untick', await ems.edit('Time Off Types', type, {'Requires allocation': 'off'}, 'All'));
  await c.until('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))}, 90); await sleep(8000);
  const s = wfSaid('6b2c9f4cf628c04aa34ac4dc', since, B.type); c.ok('message', /allocation requirement of a time off type cannot be changed once leaves of that type have been taken/i.test(s), s.slice(0, 500));
}, {limit: 240});

// ═══ part 5
const B = T.from('E2E-HR-02').names;
S.names = S.names || {iris: T.name('Iris Ng'), why: T.name('too many people away'), trip: T.name('trip called off')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const ask = async (c, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': from, 'Request End Date': to}); const r = await ems.submit(); c.saved('request', r); return r.rowId; };
const away = () => api.find('Who Is Away', '', ['Start Date', 'End Date', 'Kind'], {where: {'Employee': T.need('iris')}, pageSize: 20});
const awayDays = async () => (await away()).map(x => String(x['Start Date']).slice(0, 10) + '..' + String(x['End Date']).slice(0, 10)).sort().join(' ');
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const linesAre = async (c, label, want) => { await poll(lines, v => v === want, 90); await sleep(6000); c.eq(label, await lines(), want); };
const MAR = '03-08/8 03-09/8 03-12/8 03-15/8';
await T.step(1, async c => {
  if (!S.iris) { const r = await ems.create('Employees', {'Employee Name': N.iris, 'Department': B.dept, 'Time Off Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.iris = r.rowId; }
  if (!S.alloc) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 14}); const r = await ems.submit(); c.saved('allocation', r); S.alloc = r.rowId; }
  await c.until('Allocations', T.need('alloc'), {'Status': 'To Approve'}, 90);
  await sleep(6000); await ems.open('Allocations', S.alloc, 'All'); await press(c, 'Validate'); await c.until('Allocations', S.alloc, {'Status': 'Approved'}, 90);
  if (!S.mar) S.mar = await ask(c, '2027-03-08', '2027-03-15');
  await c.until('Time Off', T.need('mar'), {'Status': 'To Approve', 'Duration (Days)': 4}, 90);
  await ems.open('Time Off', S.mar, 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.mar, {'Status': 'Approved'}, 90);
  await sleep(6000); if (!S.apr) S.apr = await ask(c, '2027-04-05', '2027-04-08');
  await c.until('Time Off', T.need('apr'), {'Status': 'To Approve', 'Duration (Days)': 4}, 90);
  await balance(c, '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 290});
await T.step(2, async c => {
  if ((await api.get('Time Off', T.need('apr'), ['Status'])).Status === 'To Approve') { await ems.open('Time Off', S.apr, 'My Team'); const p = await press(c, 'Refuse', {fill: {'Reason': N.why}}); c.has('asks first', String(p.window || ''), 'Refuse this time off?'); }
  await c.until('Time Off', S.apr, {'Status': 'Refused', 'Reason Given': N.why}, 90);
  await balance(c, '10 of 14 days left, to be taken by 31 Dec 2027');
  await poll(awayDays, v => v === '2027-03-08..2027-03-15', 60); c.eq('Who Is Away', await awayDays(), '2027-03-08..2027-03-15');
}, {limit: 240});
await T.step(3, async c => {
  await sleep(6000); await ems.open('Time Off', T.need('apr'), 'All'); await press(c, 'Back to Approval');
  await c.until('Time Off', S.apr, {'Status': 'To Approve', 'Reason Given': '', 'First Approval': '', 'Second Approval': ''}, 90);
  await balance(c, '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 240});
await T.step(4, async c => {
  c.saved('new dates', await ems.edit('Time Off', T.need('apr'), {'Request Start Date': '2027-04-06', 'Request End Date': '2027-04-07'}, 'All'));
  await c.until('Time Off', S.apr, {'Status': 'To Approve', 'Duration (Days)': 2}, 90);
  await balance(c, '8 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027');
  const want = '2027-03-08..2027-03-15 2027-04-06..2027-04-07'; await poll(awayDays, v => v === want, 60); c.eq('Who Is Away', await awayDays(), want);
}, {limit: 240});
await T.step(5, async c => {
  await sleep(6000); await ems.open('Time Off', T.need('apr'), 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await linesAre(c, 'after approval', MAR + ' 04-06/8 04-07/8');
  await ems.open('Time Off', S.apr, 'All'); await press(c, 'Back to Approval'); await c.until('Time Off', S.apr, {'Status': 'To Approve'}, 90);
  await linesAre(c, 'after Back to Approval', MAR);
  await ems.open('Time Off', S.apr, 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await linesAre(c, 'after second approval', MAR + ' 04-06/8 04-07/8');
}, {limit: 280});
await T.step(6, async c => {
  await ems.open('Time Off', T.need('apr'), 'All');
  for (const f of ['Employee', 'Request Start Date', 'Request End Date']) { const s = await ems.state(f); c.ok('locked: ' + f, !!s.readonly, JSON.stringify(s).slice(0, 100)); }
}, {limit: 200});

// ═══ part 6
const B = T.from('E2E-HR-02').names;
S.names = S.names || {iris: T.name('Iris Ng'), why: T.name('too many people away'), trip: T.name('trip called off')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const ask = async (c, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': from, 'Request End Date': to}); const r = await ems.submit(); c.saved('request', r); return r.rowId; };
const away = () => api.find('Who Is Away', '', ['Start Date', 'End Date', 'Kind'], {where: {'Employee': T.need('iris')}, pageSize: 20});
const awayDays = async () => (await away()).map(x => String(x['Start Date']).slice(0, 10) + '..' + String(x['End Date']).slice(0, 10)).sort().join(' ');
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const linesAre = async (c, label, want) => { await poll(lines, v => v === want, 90); await sleep(6000); c.eq(label, await lines(), want); };
const MAR = '03-08/8 03-09/8 03-12/8 03-15/8';
await T.step(1, async c => {
  if (!S.iris) { const r = await ems.create('Employees', {'Employee Name': N.iris, 'Department': B.dept, 'Time Off Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.iris = r.rowId; }
  if (!S.alloc) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 14}); const r = await ems.submit(); c.saved('allocation', r); S.alloc = r.rowId; }
  await c.until('Allocations', T.need('alloc'), {'Status': 'To Approve'}, 90);
  await sleep(6000); await ems.open('Allocations', S.alloc, 'All'); await press(c, 'Validate'); await c.until('Allocations', S.alloc, {'Status': 'Approved'}, 90);
  if (!S.mar) S.mar = await ask(c, '2027-03-08', '2027-03-15');
  await c.until('Time Off', T.need('mar'), {'Status': 'To Approve', 'Duration (Days)': 4}, 90);
  await ems.open('Time Off', S.mar, 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.mar, {'Status': 'Approved'}, 90);
  await sleep(6000); if (!S.apr) S.apr = await ask(c, '2027-04-05', '2027-04-08');
  await c.until('Time Off', T.need('apr'), {'Status': 'To Approve', 'Duration (Days)': 4}, 90);
  await balance(c, '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 290});
await T.step(2, async c => {
  if ((await api.get('Time Off', T.need('apr'), ['Status'])).Status === 'To Approve') { await ems.open('Time Off', S.apr, 'My Team'); const p = await press(c, 'Refuse', {fill: {'Reason': N.why}}); c.has('asks first', String(p.window || ''), 'Refuse this time off?'); }
  await c.until('Time Off', S.apr, {'Status': 'Refused', 'Reason Given': N.why}, 90);
  await balance(c, '10 of 14 days left, to be taken by 31 Dec 2027');
  await poll(awayDays, v => v === '2027-03-08..2027-03-15', 60); c.eq('Who Is Away', await awayDays(), '2027-03-08..2027-03-15');
}, {limit: 240});
await T.step(3, async c => {
  await sleep(6000); await ems.open('Time Off', T.need('apr'), 'All'); await press(c, 'Back to Approval');
  await c.until('Time Off', S.apr, {'Status': 'To Approve', 'Reason Given': '', 'First Approval': '', 'Second Approval': ''}, 90);
  await balance(c, '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 240});
await T.step(4, async c => {
  c.saved('new dates', await ems.edit('Time Off', T.need('apr'), {'Request Start Date': '2027-04-06', 'Request End Date': '2027-04-07'}, 'All'));
  await c.until('Time Off', S.apr, {'Status': 'To Approve', 'Duration (Days)': 2}, 90);
  await balance(c, '8 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027');
  const want = '2027-03-08..2027-03-15 2027-04-06..2027-04-07'; await poll(awayDays, v => v === want, 60); c.eq('Who Is Away', await awayDays(), want);
}, {limit: 240});
await T.step(5, async c => {
  await sleep(6000); await ems.open('Time Off', T.need('apr'), 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await linesAre(c, 'after approval', MAR + ' 04-06/8 04-07/8');
  await ems.open('Time Off', S.apr, 'All'); await press(c, 'Back to Approval'); await c.until('Time Off', S.apr, {'Status': 'To Approve'}, 90);
  await linesAre(c, 'after Back to Approval', MAR);
  await ems.open('Time Off', S.apr, 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await linesAre(c, 'after second approval', MAR + ' 04-06/8 04-07/8');
}, {limit: 280});
await T.step(6, async c => {
  await ems.open('Time Off', T.need('apr'), 'All');
  for (const f of ['Employee', 'Request Start Date', 'Request End Date']) { const s = await ems.state(f); c.ok('locked: ' + f, !!s.readonly, JSON.stringify(s).slice(0, 100)); }
}, {limit: 200});

// ═══ part 7
const B = T.from('E2E-HR-02').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const wfSaid = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 900);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(7, async c => {
  if ((await status('Time Off', T.need('mar'))) !== 'Cancelled') { await ems.open('Time Off', S.mar, 'All'); const p = await press(c, 'Cancel', {fill: {'Reason': N.trip}}); c.has('asks first', String(p.window || ''), 'Cancel this time off?'); }
  await c.until('Time Off', S.mar, {'Status': 'Cancelled', 'Reason Given': N.trip}, 90);
  await poll(lines, v => v === '04-06/8 04-07/8', 90); c.eq('timesheet lines', await lines(), '04-06/8 04-07/8');
  await c.until('Allocations', T.need('alloc'), {'Time off Taken': 2}, 90);
  await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
  await ems.open('Time Off', S.mar, 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq('no button', b.join(','), '');
  await ems.page.locator('.recordHeader [class*=icon-more]:visible').last().click(); await sleep(1500); const m = (await ems.page.locator('.hap-dropdown:visible, .ming.Menu:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' '); log('menu: ' + m); c.ok('no Delete', !!m && !/Delete/.test(m), m); await ems.page.keyboard.press('Escape');
}, {limit: 280});
await T.step(8, async c => {
  if (!S.again) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': '2027-03-08', 'Request End Date': '2027-03-09'}); const r = await ems.submit(); c.saved('request again', r); S.again = r.rowId; }
  if ((await status('Time Off', T.need('again'))) !== 'Cancelled') {
    await c.until('Time Off', S.again, {'Status': 'To Approve', 'Duration (Days)': 2}, 90); await balance(c, '10 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027'); await sleep(6000);
    await ems.open('Time Off', S.again, 'All'); await press(c, 'Cancel', {fill: {'Reason': N.trip}});
  }
  await c.until('Time Off', S.again, {'Status': 'Cancelled'}, 90); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(9, async c => {
  if (!S.al2) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 5}); const r = await ems.submit(); c.saved('allocation 5', r); S.al2 = r.rowId; }
  await c.until('Allocations', T.need('al2'), {'Status': v => /To Approve|Refused/.test(v)}, 90);
  if ((await status('Allocations', S.al2)) === 'To Approve') { await sleep(6000); await ems.open('Allocations', S.al2, 'All'); const p = await press(c, 'Refuse'); c.has('asks first', String(p.window || ''), 'Refuse this allocation?'); }
  await c.until('Allocations', S.al2, {'Status': 'Refused'}, 90);
  await ems.open('Allocations', S.al2, 'All'); c.eq('no button', (await ems.buttons()).filter(x => x.enabled).map(x => x.name).join(','), '');
  await sleep(8000); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(10, async c => {
  const r = await ems.edit('Allocations', T.need('alloc'), {'Number of Days': 1}, 'All'); c.refused('1 day', r, /cannot reduce the duration below the duration of leaves already taken/i); await ems.discard().catch(() => {});
  await sleep(5000); await c.rec('Allocations', S.alloc, {'Number of Days': 14, 'Status': 'Approved'});
  c.saved('16', await ems.edit('Allocations', S.alloc, {'Number of Days': 16}, 'All')); await balance(c, '14 of 16 days left, to be taken by 31 Dec 2027');
  c.saved('14', await ems.edit('Allocations', S.alloc, {'Number of Days': 14}, 'All')); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(11, async c => {
  await sleep(6000); const since = nowS(); await ems.open('Allocations', T.need('alloc'), 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
  c.ok('Refuse offered', b.includes('Refuse'), b.join()); const p = await ems.press('Refuse'); await sleep(15000);
  let said = [...(p.messages || []), ...(p.errors || [])].join(' | '); log('press: ' + said.slice(0, 200) + ' / ' + String(p.window || '').slice(0, 100));
  if (!/approved/i.test(said)) said += ' ' + wfSaid('6b203434406cffbe8aa832ca', since, B.type) + wfSaid('6b2034399f49f7a967ff405e', since, B.type);
  c.ok('message says why', /approved time off|taken/i.test(said), said.slice(0, 500));
  await c.rec('Allocations', S.alloc, {'Status': 'Approved', 'Number of Days': 14}); await balance(c, '12 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 280});
await T.step(12, async c => {
  const type = T.from('E2E-HR-02').type; await c.rec('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))});
  const since = nowS(); c.saved('untick', await ems.edit('Time Off Types', type, {'Requires allocation': 'off'}, 'All'));
  await c.until('Time Off Types', type, {'Requires allocation': v => /^(1|true|on|yes|checked)$/i.test(String(v))}, 90); await sleep(8000);
  const s = wfSaid('6b2c9f4cf628c04aa34ac4dc', since, B.type); c.ok('message', /allocation requirement of a time off type cannot be changed once leaves of that type have been taken/i.test(s), s.slice(0, 500));
}, {limit: 240});

// ═══ part 8
const B = T.from('E2E-HR-02').names;
S.names = S.names || {iris: T.name('Iris Ng'), why: T.name('too many people away'), trip: T.name('trip called off')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = () => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need('iris')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want, 90); c.eq('balance', (l || []).map(x => x.Balance).join(';'), want); };
const ask = async (c, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.iris}); await ems.fill({'Time Off Type': B.type, 'Request Start Date': from, 'Request End Date': to}); const r = await ems.submit(); c.saved('request', r); return r.rowId; };
const away = () => api.find('Who Is Away', '', ['Start Date', 'End Date', 'Kind'], {where: {'Employee': T.need('iris')}, pageSize: 20});
const awayDays = async () => (await away()).map(x => String(x['Start Date']).slice(0, 10) + '..' + String(x['End Date']).slice(0, 10)).sort().join(' ');
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('iris')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort().join(' ');
const linesAre = async (c, label, want) => { await poll(lines, v => v === want, 90); await sleep(6000); c.eq(label, await lines(), want); };
const MAR = '03-08/8 03-09/8 03-12/8 03-15/8';
await T.step(1, async c => {
  if (!S.iris) { const r = await ems.create('Employees', {'Employee Name': N.iris, 'Department': B.dept, 'Time Off Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.iris = r.rowId; }
  if (!S.alloc) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.iris, 'Time Off Type': B.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 14}); const r = await ems.submit(); c.saved('allocation', r); S.alloc = r.rowId; }
  await c.until('Allocations', T.need('alloc'), {'Status': 'To Approve'}, 90);
  await sleep(6000); await ems.open('Allocations', S.alloc, 'All'); await press(c, 'Validate'); await c.until('Allocations', S.alloc, {'Status': 'Approved'}, 90);
  if (!S.mar) S.mar = await ask(c, '2027-03-08', '2027-03-15');
  await c.until('Time Off', T.need('mar'), {'Status': 'To Approve', 'Duration (Days)': 4}, 90);
  await ems.open('Time Off', S.mar, 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.mar, {'Status': 'Approved'}, 90);
  await sleep(6000); if (!S.apr) S.apr = await ask(c, '2027-04-05', '2027-04-08');
  await c.until('Time Off', T.need('apr'), {'Status': 'To Approve', 'Duration (Days)': 4}, 90);
  await balance(c, '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 290});
await T.step(2, async c => {
  await ems.open('Time Off', T.need('apr'), 'My Team'); const p = await press(c, 'Refuse', {fill: {'Reason': N.why}, confirm: false}); const w = JSON.stringify(p.window || ''); c.ok('asks first', /Refuse this time off\?/.test(w), w.slice(0, 160)); c.saved('refused', await ems.submit());
  await c.until('Time Off', S.apr, {'Status': 'Refused', 'Reason Given': N.why}, 90);
  await balance(c, '10 of 14 days left, to be taken by 31 Dec 2027');
  await poll(awayDays, v => v === '2027-03-08..2027-03-15', 60); c.eq('Who Is Away', await awayDays(), '2027-03-08..2027-03-15');
}, {limit: 240});
await T.step(3, async c => {
  await sleep(6000); await ems.open('Time Off', T.need('apr'), 'All'); await press(c, 'Back to Approval');
  await c.until('Time Off', S.apr, {'Status': 'To Approve', 'Reason Given': '', 'First Approval': '', 'Second Approval': ''}, 90);
  await balance(c, '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 240});
await T.step(4, async c => {
  c.saved('new dates', await ems.edit('Time Off', T.need('apr'), {'Request Start Date': '2027-04-06', 'Request End Date': '2027-04-07'}, 'All'));
  await c.until('Time Off', S.apr, {'Status': 'To Approve', 'Duration (Days)': 2}, 90);
  await balance(c, '8 of 14 days left, 2 waiting for approval, to be taken by 31 Dec 2027');
  const want = '2027-03-08..2027-03-15 2027-04-06..2027-04-07'; await poll(awayDays, v => v === want, 60); c.eq('Who Is Away', await awayDays(), want);
}, {limit: 240});
await T.step(5, async c => {
  await sleep(6000); await ems.open('Time Off', T.need('apr'), 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await linesAre(c, 'after approval', MAR + ' 04-06/8 04-07/8');
  await ems.open('Time Off', S.apr, 'All'); await press(c, 'Back to Approval'); await c.until('Time Off', S.apr, {'Status': 'To Approve'}, 90);
  await linesAre(c, 'after Back to Approval', MAR);
  await ems.open('Time Off', S.apr, 'My Team'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await linesAre(c, 'after second approval', MAR + ' 04-06/8 04-07/8');
}, {limit: 280});
await T.step(6, async c => {
  await ems.open('Time Off', T.need('apr'), 'All');
  for (const f of ['Employee', 'Request Start Date', 'Request End Date']) { const s = await ems.state(f); c.ok('locked: ' + f, !!s.readonly, JSON.stringify(s).slice(0, 100)); }
}, {limit: 200});
