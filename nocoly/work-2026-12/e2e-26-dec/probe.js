const id = '432bd4fe-cf07-4ed0-b94d-078cc3814e32';
const read = async label => { const l = await api.related('Orders', id, 'Order Lines', ['Product','Combo Choices','Subtotal']); log(label + ' ' + JSON.stringify(l.map(r=>[String(r.Product).slice(19), r.Subtotal, String(r['Combo Choices']).replace(/TEST 26DEC SALES r3 |TEST 26DEC SALES /g,'').slice(0,90)]))); };
await ems.open('Orders', id); await sleep(3000); const n = (await ems.rows('Order Lines')).findIndex(x=>/Desk set/.test(x.Product))+1; await ems.openRow('Order Lines', n); const it = await ems.item('Combo Choices', {ws:'Order Lines'});
await it.loc.locator('input').first().focus(); await ems.page.keyboard.press('ArrowDown'); await sleep(2000);
const drop = ems.page.locator('.hap-select-dropdown:visible').last(); log('options: ' + (await drop.innerText().catch(e=>e.message)).replace(/TEST 26DEC SALES r3 /g,'').replace(/\n/g,' | ').slice(0,300));
await drop.getByText(/Choose a desk: .*oak desk/).first().click(); await sleep(900);
await ems.page.keyboard.press('Tab'); await ems.page.locator('.hap-modal:visible, .childTableRowDetailDialog:visible').last().getByText('Sequence', {exact: true}).last().click().catch(()=>{}); await sleep(800); await ems.shot('choice'); await ems.closeRow(); const s = await ems.save(); log('save ' + s.ok); await sleep(40000); await read('after save');
