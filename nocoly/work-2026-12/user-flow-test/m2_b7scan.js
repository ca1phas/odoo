const bp=(await api.find('By-products','',['By-product','Bill of Materials','Quantity','Unit','Cost Share (%)','Produced in Operation'],{pageSize:100}));
log(bp.length, JSON.stringify(bp.map(x=>[x['By-product'],x['Bill of Materials'],x.Quantity,x.Unit,x['Cost Share (%)'],x['Produced in Operation']].join('|'))));
const bills=[...new Set(bp.map(x=>x['Bill of Materials']))];
const mos=[]; for (let p=1;p<=4;p++) { const r=await api.find('Manufacturing Orders','',['Reference','State','Bill of Material','Quantity To Produce'],{pageSize:100,pageIndex:p,page:p}); mos.push(...r); if(r.length<100) break; }
const u=[...new Map(mos.map(m=>[m._rowid,m])).values()]; log(u.length, JSON.stringify(u.filter(m=>bills.includes(m['Bill of Material'])&&!/Done|Cancelled|Draft/.test(m.State)).map(m=>[m.Reference,m.State,m['Bill of Material'],m['Quantity To Produce'],m._rowid].join('|'))));
