log('COSTS',js(await api.related('Vehicles',S.vB6,'Costs',['Description','Date','Cost'])).replace(/TEST UAT SERVICE /g,''));
