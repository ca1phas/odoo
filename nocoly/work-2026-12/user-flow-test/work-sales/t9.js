const nap=ms=>new Promise(r=>setTimeout(r,ms));const ids=[];
for(const [n,t] of [['TEST UAT SALES Fitting service','Service'],['TEST UAT SALES Stool','Goods']]){
await ems.list('Products','Products');await nap(12000);await ems.startNew('Products');await ems.fill({'Name':n,'Product Type':t});const a=await ems.submit();log(JSON.stringify(a).slice(0,200));ids.push(a.rowId);await nap(2000);}
await nap(12000);for(const r of ids)log(JSON.stringify(await api.get('Products',r,['Name','Product Type','Track Inventory','Tracking'])));
