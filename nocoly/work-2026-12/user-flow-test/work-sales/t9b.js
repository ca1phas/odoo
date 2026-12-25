const nap=ms=>new Promise(r=>setTimeout(r,ms));const F=['Name','Product Type','Track Inventory','Tracking'];
await ems.cancelNew();await nap(1000);await ems.list('Products','Products');await nap(12000);await ems.startNew('Products');await ems.fill({'Name':'TEST UAT SALES Stool','Tracking':'By Lots'});const a=await ems.submit();log(JSON.stringify(a).slice(0,200));const r=a.rowId;
await nap(12000);log('new goods',JSON.stringify(await api.get('Products',r,F)));
await ems.open('Products',r);await nap(5000);await ems.fill({'Track Inventory':'off'});log(JSON.stringify(await ems.save()).slice(0,200));await nap(12000);log('unticked',JSON.stringify(await api.get('Products',r,F)));
