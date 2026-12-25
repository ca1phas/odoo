log(await api.find('Manufacturing Orders','',['Reference','State','Source','Sales Order','Product','Quantity To Produce','Reordering Rule','Made For'],{pageSize:6}));
