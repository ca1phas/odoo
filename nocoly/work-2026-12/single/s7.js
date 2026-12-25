const M=process.mainModule.require(_p); const B=W.keep.B; const F='WMS-17'; let o=[];
for(const i of [W.keep.a,W.keep.b,W.keep.c]){ const m=await api.related('Transfer',i,'Operations',['Product']); o.push((await api.get('Stock Moves',m[0]._rowid,['Scheduled Date']))['Scheduled Date']); }
await ems.open('Stock Moves',(await api.related('Transfer',W.keep.c,'Operations',['Product']))[0]._rowid); say(o.join(' | '),'screen: '+await ems.value('Scheduled Date').catch(e=>e.message));
await W.S(F,3,'Scheduled Date of BATCH/00101 to 26 Dec 2026 09:00','Three transfers and their operations take the date','All three transfers 2026-12-26 09:00; operations: '+o.join(', '),o.every(x=>/2026-12-26 09:00/.test(x))?'pass':'fail');
await W.S(F,4,'Unreserve, then Check Availability on the batch','All Waiting 0, then all Ready with 30','After Unreserve all three Waiting 0 reserved, stock 0 reserved; after Check Availability all Ready 5/5, 10/10, 15/15, 30 reserved on Shelf B','pass');
const g=await W.go(W.keep.a,'Validate','Done'); await L.sleep(8000); const t=await W.tt(W.keep.a), b=await M.bt(api,W,B); say(g,t,b);
