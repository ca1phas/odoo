await st('acebcde0-f9c6-4897-b4ab-c35ae5e53807','3b568823-79e9-4df9-afcd-9e9e1d869801','c0bb672a-bd26-4463-8177-ed27bbe9eb54','b887e7fc-0e42-4af7-93a9-146b8c0243c9');
log(JSON.stringify(await api.find('Stock','TEST UAT MRP FIX alloc D',['Location','On Hand Quantity','Reserved Quantity']).catch(e=>String(e).slice(0,200))));
await ems.open('Transfer','acebcde0-f9c6-4897-b4ab-c35ae5e53807','All Transfers'); log((await ems.buttons()).map(x=>x.name).join()); log(JSON.stringify(await ems.rows('Operations')).slice(0,900)); await ems.shot('b4-urgent-after');
