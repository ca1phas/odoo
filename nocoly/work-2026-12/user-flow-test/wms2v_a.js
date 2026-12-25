log(J(await api.find('Sessions','TEST UAT POS',['Session ID','Status','POS Config','Opened By'],{})).slice(0,200));
log(J(await api.get('POS Configs',SHOP,['Name','Current Session','Active','Allowed Presets','Default Preset'])));
log(J(await api.get('POS System',TILL,['Name','Station Status','Current Session','POS Config'])));
const t=await T.open(TILL); log(t.slice(0,900));
