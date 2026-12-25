const F=['Manufacturing Order','Product','Bill of Material','Quantity','Unit','Source Location','Destination Location'];
const V=async()=>{ const v=await ems.values(F); return F.map(k=>k.slice(0,8)+'='+(/^(What the|How much|The unit|Location where|The manu)/.test(v[k])?'-':v[k])).join(' | '); };
