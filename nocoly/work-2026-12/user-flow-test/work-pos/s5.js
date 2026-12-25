await T.click('Open the register'); await sleep(6000); log((await T.text()).slice(0,200));
log(await sell([['Mug',1]])); 
const o=(await api.find('POS Orders','POS/2026/12',['Order Reference','Status','Amount Paid','Session'])).slice(0,4); log(o);
