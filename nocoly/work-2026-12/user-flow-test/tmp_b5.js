const g=()=>api.get('Leads',S.K3,['Sales Team','Stage']);
const team=async(t)=>{ await ems.open('Leads',S.K3,'All Opportunities'); await ems.tab('Extra Info').catch(()=>{}); await H.rel('Sales Team',t); const r=await ems.save(); return r&&r.ok; };
