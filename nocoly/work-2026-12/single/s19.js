const M=process.mainModule.require(_p); const g=W.keep.g, B=W.keep.B9;
say(await W.go(g,'Create Backorder','Done')); await api.wait('Batch Transfers',B,'Status','Done',45); await L.sleep(8000);
say(await M.bt(api,W,B), (await api.get('Batch Transfers',B,['Operation Result']))['Operation Result']); say(await W.tt(g)); 
const bo=(await api.find('Transfer',W.P+'B WMS-17 g',['Reference','Status','Backorder Of','Batch Transfer'],{pageSize:9})); say(JSON.stringify(bo)); const x=bo.find(q=>q['Backorder Of']); if(x){W.keep.bo=x._rowid; say(await W.tt(x._rowid));} say(await W.st(W.P+'B Bracket'));
