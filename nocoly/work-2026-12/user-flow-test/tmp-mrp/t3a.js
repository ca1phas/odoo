const m=(await api.find('Manufacturing Orders','WH/MO/00138',['Product','Bill of Material']))[0]; log(JSON.stringify(m).slice(0,200));
await ems.list('Manufacturing Orders'); await sl(6000); const o=await order(m.Product.replace(P,''),1,'B3 chain'); log(o.ref,o.bom,JSON.stringify(o.r).slice(0,100)); log(JSON.stringify(await ems.press('Confirm',{confirm:true})).slice(0,120));
log(await until(()=>wos(o.id),v=>/Ready/.test(v)&&/Waiting/.test(v),50)); await sl(3000); log(await wos(o.id));
