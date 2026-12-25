log(JSON.stringify(await api.get('Transfer','c0bb672a-bd26-4463-8177-ed27bbe9eb54',['Batch Transfer','Status'])),JSON.stringify(await api.get('Transfer','f4346107-7c05-43ae-b92b-c661622c1634',['Batch Transfer','Status'])));
log((await api.related('Batch Transfers','36862e51-fd6b-44c1-ad50-961eb4117f0c','Transfers',['Reference','Status'])).map(x=>x.Reference).join());
await st('acebcde0-f9c6-4897-b4ab-c35ae5e53807','3b568823-79e9-4df9-afcd-9e9e1d869801');
