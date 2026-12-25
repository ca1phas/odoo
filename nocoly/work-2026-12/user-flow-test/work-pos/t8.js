await T.open(TILL); log(await sell([['Mug',1]],'Card'));
const o=(await api.find('POS Orders','POS/2026/12',['Order Reference','Status']))[0]; const p=(await api.related('POS Orders',o._rowid,'POS Payments',['Payment Reference','Payment Method']))[0]; log(o,p);
const S=(await api.find('Sessions','POS/2026/00098',['Session ID']))[0]._rowid; globalThis.SES=S;
const cnt=async()=>J(await api.related('Sessions',S,'Counted by Method',['Payment Method','Expected']));
await sleep(6000); log('after sale',await cnt(), await api.get('Sessions',S,['Expected Cash in Drawer','Expected Cash']).catch(e=>e.message));
log(await ems.edit('POS Payments',p._rowid,{'Payment Method':'TEST UAT POS Cash'}));
for(let i=0;i<8;i++){ await sleep(3000); log(i*3+3, await cnt()); }
