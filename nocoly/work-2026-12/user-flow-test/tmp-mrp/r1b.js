await ems.page.goto('https://www.nocoly.com').catch(()=>0);
await ems.list('Products').catch(e=>log('L',String(e).slice(0,200))); await slp(8000); await ems.shot('prodlist');
log(await prod('alloc A'));
