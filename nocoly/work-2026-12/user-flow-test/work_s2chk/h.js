for (const [d,q,k] of [['2026-11-30',1,'ha'],['2026-12-01',2,'hb'],['2026-12-31',3,'hc'],['2027-01-01',4,'hd']]) { if (S[k]) continue; 
 const r=await hours(k,{'Date':d,'Project':(await api.get('Projects',S.J2,['Name'])).Name,'Task':S.T2,'Employee':P+'Engineer','Quantity':q,'Description':'TEST UAT S2C '+d}).catch(e=>String(e).slice(0,250)); log(d,js(r).slice(0,300)); }
