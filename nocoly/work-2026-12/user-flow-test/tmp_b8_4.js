const id=globalThis.b8id; const l=(await api.find('Lots & Serial Numbers','NOLOT-B8',['Lot/Serial Number','Product'],{pageSize:20})).map(x=>x['Lot/Serial Number']); say('lots that exist:',l.join(', ')||'none');
say(await W.go(id,'Validate')); await sleep(3000); const t=await W.t(id); say('after Validate:',t.ref,t.status,'|',t.msg);
