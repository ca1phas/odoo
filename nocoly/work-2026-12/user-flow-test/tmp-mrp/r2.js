await ems.cancelNew().catch(()=>0);
log((await api.find('Products','MRP FIX alloc',['Name'])), (await api.find('Transfer','',['Reference','Status','Operation Type'],{pageSize:5})).map(x=>x.Reference+' '+x.Status));
