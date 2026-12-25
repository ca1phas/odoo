H.plus = async (month, name, extra) => { const p=ems.page; await p.setViewportSize({width:3600,height:1500}); await ems.list('Leads','Forecast'); await sleep(5000);
 const col=p.locator('.boardDataRecordListWrap').filter({has:p.locator('.boardTitle',{hasText:new RegExp('^'+month+'$')})}).first(); await col.hover(); await col.locator('.addBoardRecord').click({force:true}); await sleep(3500);
 const reqs=[]; const on=r=>{ if(/AddWorksheetRow/.test(r.url())) reqs.push(r.postData()); }; p.on('request',on);
 await ems.fill({'Opportunity':name,'Expected Revenue':600,...(extra||{})}); const r=await ems.submit(); p.off('request',on);
 let c=null; try{ const d=JSON.parse(reqs[0]); c=(d.receiveControls||[]).filter(x=>['6ab607357d58b0f44955a488','6aad111d7d58b0f449314227'].includes(x.controlId)).map(x=>[x.controlId.slice(-4),x.value]); }catch(e){c=String(e)}
 return {ok:r.ok,rowId:r.rowId,errors:r.errors,sent:c,n:reqs.length}; };
