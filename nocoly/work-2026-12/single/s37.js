const M=process.mainModule.require(_p); const k=W.keep; await ems.open('Batch Transfers',k.WV); await ems.tab('Select Wave Operations').catch(()=>{});
say(await M.wavePick(ems,L,'TEST UAT WMS B Bracket',['UWA/OUT/03106','UWA/OUT/03108'])); const {loc}=await ems.item('Select Wave Operations'); say(L.norm(await loc.innerText()).slice(0,300)); say(JSON.stringify(await ems.save()).slice(0,200)); 
say(await M.bgo(ems,api,L,W,k.WV,'Add to Wave','')); await L.sleep(25000); say(await M.bt(api,W,k.WV), JSON.stringify(await api.get('Batch Transfers',k.WV,['Operation Result','Is a Wave']))); say(await W.tt(k.w1),await W.tt(k.w2));
for(const t of await api.find('Transfer','',['Reference'],{where:{'Batch Transfer':k.WV}})) say(await W.tt(t._rowid));
