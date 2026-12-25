const ws='Lots & Serial Numbers'; const v=undefined;
for(const [n,p] of [['UWP-101','TEST UAT WMS Paint'],['TEST UAT PURCHASE LOT-1','TEST UAT WMS Paint']]){ const r=await ems.create(ws,{'Product':p,'Lot/Serial Number':n},v).catch(e=>({err:String(e).slice(0,200)})); log(n,r); if(!r.ok){await ems.shot('b9-'+n.length);await ems.cancelNew().catch(()=>{});} }
log(await api.find(ws,'UWP-101',['Lot/Serial Number','Product']));
