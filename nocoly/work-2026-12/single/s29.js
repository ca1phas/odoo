const M=process.mainModule.require(_p); const k=W.keep; const p=ems.page;
await p.locator('.hap-modal:visible, .mdModal:visible').last().locator('button').filter({hasText:/^OK$/}).click(); await L.sleep(15000);
const x=await api.get('Transfer',k.h1,['Batch Transfer','Batch Reference (batching)']); say(JSON.stringify(x)); const b=(await api.find('Batch Transfers','BATCH/001',['Batch Reference','Status','Operation Type'],{pageSize:20})); say(JSON.stringify(b).slice(0,500));
const mine=b.find(z=>z['Batch Reference']===x['Batch Transfer']); if(mine){k.AB=mine._rowid; say(await M.bt(api,W,mine._rowid));} say((await W.tt(k.h2)).split('\n')[0],(await W.tt(k.h3)).split('\n')[0]); say(await M.notices(ems,L,'transfers? (is|are) now in'));
