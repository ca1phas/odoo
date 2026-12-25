const id=await W.recv('FIX B8 b',[['Paint',2]],'C Receipts'); say('receipt',id, await W.go(id,'Mark as To Do','Ready'));
say('line', JSON.stringify(await W.line(id,1,{'Lot/Serial Number Name':'NOLOT-B8-2'}))); await sleep(9000);
say(JSON.stringify(await api.related('Transfer',id,'Detailed Operations',['Quantity','Lot/Serial Number','Lot/Serial Number Name']))); globalThis.b8id=id;
