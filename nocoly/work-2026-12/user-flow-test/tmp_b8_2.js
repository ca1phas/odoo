const d0=await api.related('Transfer','32fb801e-017c-46a3-8a10-2de95b6c346e','Detailed Operations',['Quantity','Lot/Serial Number','Lot/Serial Number Name']); say('ordinary type, new number:',JSON.stringify(d0));
const all=(await api.find('Operation Types','C Receipts',['Operation Type','Create New Lots/Serial Numbers','Use Existing Lots/Serial Numbers'],{pageSize:300})).filter(x=>x['Operation Type']==='TEST UAT WMS C Receipts'); say(all.length,JSON.stringify(all[0])); if(all.length!==1) return 'stop';
const ot=all[0]._rowid; say('set', JSON.stringify(await W.edit('Operation Types', ot, {'Create New Lots/Serial Numbers': false})));
say('type now',JSON.stringify(await api.get('Operation Types',ot,['Operation Type','Create New Lots/Serial Numbers','Use Existing Lots/Serial Numbers'])));
