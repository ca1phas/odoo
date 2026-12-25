const vs=L.wsMeta('POS Payments').views; if(!vs.some(v=>v.name==='Unpaid Orders')) vs.push({viewId:'6b2de56f60452c88e55a1c74',name:'Unpaid Orders',viewType:0});
const O='53c5e2e0-4409-4200-bfde-4f133e667230';
log('card count', await api.related('Sessions', (await api.find('Sessions','POS/2026/00098',['Session ID']))[0]._rowid,'Counted by Method',['Payment Method','Expected','Counted']).catch(e=>e.message));
await ems.list('POS Payments','Unpaid Orders'); await sleep(1500); log('rows', (await ems.listRows()).slice(0,4));
const c=page.getByText('PAY/2026/00467').first(); await c.hover(); const b=await c.boundingBox(); await page.mouse.click(258,b.y+b.height/2); await sleep(900); await ems.shot('fix-u1');
await page.getByText('Delete',{exact:true}).last().click(); await sleep(1200); await ems.shot('fix-u2');
