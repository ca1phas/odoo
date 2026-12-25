globalThis.CAP='Storage Capacity Lines';
globalThis.addCap=async(cat,n,v)=>{ let r; try{ await ems.open('Storage Categories',cat); await ems.press('Add a Capacity',{confirm:false}); await ems.fill(v,{ws:'Storage Capacity Lines'}); r=await ems.submit(); }catch(e){r=String(e).slice(0,250)} log(n,JSON.stringify(r).slice(0,330)); if(!r||!r.ok) await ems.cancelNew().catch(()=>{}); return r;};
