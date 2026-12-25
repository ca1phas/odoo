const nap=ms=>new Promise(r=>setTimeout(r,ms));
await ems.list('Orders','Quotations & Orders');await nap(15000);await ems.startNew('Orders');
const f=await ems.field?.('Customer');log(typeof f);
