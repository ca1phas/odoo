const fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'); const F = '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33/state.json';
const D = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}; const keep = () => fs.writeFileSync(F, JSON.stringify(D)); const at = () => new Date(Date.now() + 288e5).toISOString().slice(11, 19);
const N = D.names = D.names || {buyer: 'TEST 26DEC B33 Buyer', a: 'TEST 26DEC B33 item A', b: 'TEST 26DEC B33 item B'}; D.refA = D.refA || '933' + String(Date.now()).slice(-6); D.refB = D.refB || '934' + String(Date.now()).slice(-6); keep();
if (!D.buyer) { D.buyer = (await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Contacts')).rowId; keep(); }
for (const [k, n, ref] of [['a', N.a, D.refA], ['b', N.b, D.refB]]) if (!D[k]) { D[k] = (await ems.create('Products', {'Name': n, 'Sales Price': 10, 'Sales Taxes': '10% G', 'Internal Reference': ref, 'Invoicing Policy': 'Ordered quantities'}, 'Products')).rowId; keep(); }
for (const k of ['a', 'b']) for (let i = 0; i < 30 && !D[k + 'V']; i++) { const l = await api.related('Products', D[k], 'Variants', ['Product']); if (l[0]) { D[k + 'V'] = l[0]._rowid; keep(); } else await sleep(3000); }
for (const [k, n, ref] of [['qa', N.a, D.refA], ['qb', N.b, D.refB]]) if (!D[k]) { const id = (await ems.create('Stock', {'Product': `[${ref}] ${n}`, 'Location': 'WH/Stock', 'Counted': 200}, 'Stock')).rowId; await sleep(4000); await ems.open('Stock', id); await ems.press('Apply'); D[k] = id; keep(); }
log('ready', at(), D.a && D.b && D.qa && D.qb ? 'products and stock' : JSON.stringify(D));
if (!D.order5) {
  const rows = [['Product', 'Description', 'Quantity', 'Unit Price']]; for (let i = 1; i <= 25; i++) rows.push([i % 2 ? `[${D.refA}] ${N.a}` : `[${D.refB}] ${N.b}`, 'line ' + i, i % 4 + 1, i + 0.39]);
  const f = '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33/lines25.xlsx'; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append(r)\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]);
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.tab('Order Lines').catch(() => {}); await sleep(2500); const p = page;
  const add = p.locator('.workSheetNewRecord:visible').last().getByRole('button', {name: /Add a row/}).first(); await add.waitFor({timeout: 20000}); await add.scrollIntoViewIfNeeded(); const b = await add.boundingBox();
  await p.mouse.click(b.x + b.width + 61, b.y + b.height / 2); await sleep(1000); await p.getByText('Add records', {exact: true}).last().click(); await sleep(1500); await p.locator('input[type=file]').last().setInputFiles(f); await sleep(6000);
  await p.getByText('Import', {exact: true}).last().click(); await sleep(3000); for (let k = 0; k < 60 && await p.getByText('Importing data').first().isVisible().catch(() => false); k++) await sleep(1500); await sleep(6000);
  D.order5 = (await ems.submit()).rowId; keep(); log('quotation saved', at(), D.order5);
}
if (!D.confirmed5) { await ems.open('Orders', D.order5); const r = await ems.press('Confirm'); D.confirmed5 = at(); keep(); log('Confirm', D.confirmed5, JSON.stringify(r).slice(0, 160)); }
if (!D.po) {
  const rows = [['Product', 'Description', 'Quantity', 'Unit Price']]; for (let i = 1; i <= 25; i++) rows.push([i % 2 ? `[${D.refA}] ${N.a}` : `[${D.refB}] ${N.b}`, 'line ' + i, i % 4 + 1, i + 0.39]);
  const f = '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33/lines25.xlsx'; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append(r)\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]);
  await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.buyer}); await ems.tab('Order Lines').catch(() => {}); await sleep(2500); const p = page;
  const add = p.locator('.workSheetNewRecord:visible').last().getByRole('button', {name: /Add a row/}).first(); await add.waitFor({timeout: 20000}); await add.scrollIntoViewIfNeeded(); const b = await add.boundingBox();
  await p.mouse.click(b.x + b.width + 61, b.y + b.height / 2); await sleep(1000); await p.getByText('Add records', {exact: true}).last().click(); await sleep(1500); await p.locator('input[type=file]').last().setInputFiles(f); await sleep(6000);
  await p.getByText('Import', {exact: true}).last().click(); await sleep(3000); for (let k = 0; k < 60 && await p.getByText('Importing data').first().isVisible().catch(() => false); k++) await sleep(1500); await sleep(6000);
  D.po = (await ems.submit()).rowId; keep(); log('RFQ saved', at(), D.po);
}
if (!D.poc) { await ems.open('Purchase Orders', D.po); const r = await ems.press('Confirm Order'); D.poc = at(); keep(); log('Confirm Order', D.poc, JSON.stringify(r).slice(0, 160)); }
if (!D.poch) { await ems.open('Purchase Orders', D.po); await ems.editRow('Order Lines', 5, {'Quantity': 9}); await ems.addRow('Order Lines', {'Product': `[${D.refA}] ${N.a}`, 'Quantity': 7}).catch(e => log('add', String(e).slice(0, 200))); const r = await ems.save(); D.poch = at(); keep(); log('PO line 5 to 9 and a line added', D.poch, JSON.stringify(r).slice(0, 160)); }
