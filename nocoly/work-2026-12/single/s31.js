const M=process.mainModule.require(_p); const k=W.keep;
for(const x of await W.find(W.P+'B WMS-17 h')) if(['UWA/OUT/03067','UWA/OUT/03073'].includes(x.Reference)||(/Ready|Waiting/.test(x.Status)&&x['Source Document'].startsWith(W.P+'B WMS-17'))) say(x.Reference,x['Source Document'],await W.go(x._rowid,'Cancel Transfer','Cancelled').catch(e=>e.message.slice(0,100)));
say(await W.st(W.P+'B Bracket'));
for(const n of ['Main: Delivery Orders','Branch: Delivery Orders']){ const t=(await api.find('Operation Types',W.P+n,['Display Name'],{pageSize:5})); say(JSON.stringify(t).slice(0,300)); }
