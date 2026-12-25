const r=await api.find('Product Categories','',['Complete Name']); 
for(const x of r){ const g=await api.get('Product Categories',x._rowid,['Income Account','Income account to use (Service)','Expense Account','Expense account to use (Service)']); log(x['Complete Name'].slice(-22)+': '+Object.values(g).slice(0,4).map(v=>String(v).slice(0,6)).join(',')+' ; '); }
