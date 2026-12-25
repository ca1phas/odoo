const M=process.mainModule.require(_p); const k=W.keep; const p=ems.page;
const c=await M.tick(ems,L,'Transfer','All Transfers','B WMS-17 h',/./,/UWA\/OUT\/030(59|62)"/); say(c); if(!/^2 of/.test(c)) { await ems.shot('t2'); return; }
const t=L.norm(await p.locator('body').innerText()); const i=t.indexOf('Selected 2'); say(t.slice(i,i+300)); W.keep.where=(await p.getByText(/^Add to Batch$/).count());
if(W.keep.where){ await p.getByText(/^Add to Batch$/).first().click(); } else { await p.getByText(/^More$/).first().click(); await L.sleep(900); await p.locator('.hap-dropdown:visible, .Menu:visible').getByText(/^\s*Add to Batch\s*$/).last().click(); }
await L.sleep(2500); await ems.shot('addbatch'); const w=p.locator('.hap-modal:visible, .mdModal:visible').last(); say('WINDOW '+L.norm(await w.innerText().catch(()=>'')).slice(0,400));
