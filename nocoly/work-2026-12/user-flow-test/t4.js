log(await stock('Wall Paint','Coaster','Shelf','Stool'));
for (const p of ['Wall Paint','Coaster','Shelf Board']) log(p, JSON.stringify(await api.find('Bill of Materials',P+p,['Reference','Product','Quantity','BoM Lines'],{pageSize:6})).slice(0,400));
log(JSON.stringify(await api.find('Unbuild Orders','',['Reference','Status','Product','Bill of Material','Manufacturing Order','Quantity'],{pageSize:4})));
