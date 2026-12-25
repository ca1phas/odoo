globalThis.AO={ws:'Activities'};
globalThis.act = async (type) => { if(type) await H.rel('Activity Types',type,AO); await sleep(1500); const o={}; for (const f of ['Activity Types','Summary','Due Date','Notes']) o[f]=await ems.value(f,AO); return JSON.stringify(o); };
globalThis.clr = async()=>{ const c=ems.page.getByText('Clear',{exact:true}).last(); if (await c.count() && await c.isVisible()) { await c.click(); await sleep(1500);} };
