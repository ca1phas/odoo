const M=process.mainModule.require(_p); const k=W.keep;
const f=L.wsMeta('Operation Types').controls||L.wsMeta('Operation Types').fields||[]; say(f.filter(c=>![22,52].includes(c.type)&&!/obsolete|Service|Card|Count/.test(c.controlName||c.name)).map(c=>c.controlName||c.name).slice(0,75).join(', '));
const t=await api.find('Operation Types','TEST UAT WMS C Deliveries',undefined,{pageSize:2}); say(JSON.stringify(t).slice(0,300)); if(t[0]){ await ems.open('Operation Types',t[0]._rowid); say(JSON.stringify(await ems.readForm()).slice(0,1800)); }
k.rh=await W.recv('B WMS-18 stock',[['B Hinge',60]]); await W.press(k.rh,'Mark as To Do',{confirm:true}); await W.until(k.rh,'Ready',30); say(await W.go(k.rh,'Validate','Done')); 
