for(const c of [KIOSK]){ log(await api.related('POS Configs',c,'Sessions',['Session ID','Status']).catch(e=>e.message)); }
log((await api.find('POS Configs','TEST UAT POS',['Name'].filter(x=>L.wsMeta('POS Configs').controls.some(c=>c.controlName===x)))).map(x=>J(x)));
log(await api.get('POS System',KTILL,['Terminal Name','Station Status']));
