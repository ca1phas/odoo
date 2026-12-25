const id='818d6c98-fb55-4a76-9b8c-d5781bcb7f3a';
await ems.open('Orders',id,'My Quotations'); await ems.tab('Other Info'); await new Promise(r=>setTimeout(r,1500)); log('visible',await ems.visible('Manufacturing Orders'), await ems.rows('Manufacturing Orders').catch(e=>String(e).slice(0,150)));
await page.getByText('Manufacturing Orders',{exact:false}).last().scrollIntoViewIfNeeded().catch(()=>{}); await ems.shot('b11-otherinfo');
await ems.tab('Order Lines').catch(e=>log(String(e).slice(0,100)));
log(await ems.editRow('Order Lines',1,{'Quantity':3})); log(await ems.save());
log(await api.related('Orders',id,'Order Lines',['Product','Quantity']));
