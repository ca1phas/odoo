const r=await api.find('Transfer','FIX B8 b',['Reference','Status','Source Document','Operation Type'],{pageSize:5}); say(JSON.stringify(r)); const id=r[0]._rowid; globalThis.b8id=id;
await ems.open('Transfer',id); await sleep(2500); say('add',JSON.stringify(await W.add(id,'Operations',{Product:'TEST UAT WMS Paint',Demand:2}))); await sleep(500);
say(await W.go(id,'Mark as To Do','Ready')); say('line', JSON.stringify(await W.line(id,1,{'Lot/Serial Number Name':'NOLOT-B8-2'})));
