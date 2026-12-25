const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const F='1cfb19a9-a60d-49f9-9841-a8f2b9cd772e',S='b15df44d-1e71-40bc-9390-455be8ea42c1';
const p=(await api.get('Products','597f7350-faee-4055-bb99-74fff6d708cd',['Name','Product Name','Sales Price']).catch(e=>e.message)); log(J(p));
await ems.discard(); await ems.open('Orders',S);
const nm=(await api.find('Products','TEST UAT CRM'))[0]; log(J(nm));
