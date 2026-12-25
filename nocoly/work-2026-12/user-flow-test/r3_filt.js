H.qtest = async (view, teams, query=true) => { const p=ems.page; await p.setViewportSize({width:1600,height:1000}); await ems.list('Leads',view); await sleep(4000);
 const reqs=[]; const on=r=>{ if(/GetFilterRows/.test(r.url())&&!/Total|Nav/.test(r.url())) { try{ const d=JSON.parse(r.postData()); reqs.push((d.fastFilters||[]).map(f=>(f.values||[]).length)); }catch(e){} } }; p.on('request',on);
 const tot=async()=>(await p.getByText(/^Total/).allInnerTexts())[0]; const o=[await tot()];
 const it=p.locator('.conditionItem').filter({hasText:'Sales Team'}).first(); await it.locator('.hap-select, .RelateRecordDropdown').first().click(); await sleep(2500);
 for (const t of teams) { await p.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible').last().getByText(t).first().click(); await sleep(900); }
 await ems.shot('r3-q-'+view.replace(/\W/g,'')); const n0=reqs.length;
 if (query) for (let i=0;i<2;i++) { await p.getByText('Query',{exact:true}).first().click(); await sleep(3500); o.push([await tot(),(await it.innerText()).replace(/\s+/g,' ').slice(0,60),JSON.stringify(reqs)]); }
 else { o.push([await tot(),'open still',JSON.stringify(reqs)]); await p.mouse.click(900,14); await sleep(3500); o.push([await tot(),(await it.innerText()).replace(/\s+/g,' ').slice(0,60),JSON.stringify(reqs)]); }
 p.off('request',on); return o; };
