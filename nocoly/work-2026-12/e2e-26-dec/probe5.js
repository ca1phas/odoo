const got=[]; const h = r => { if (/report\/getData/i.test(r.url())) got.push(r.postData()); }; 
await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652b9/6ab353b77e7f0f2333bec7d2', true); await sleep(10000);
page.on('request', h);
await page.getByText('Order date', {exact: true}).first().locator('xpath=following::*[contains(@class,"ant-picker") or contains(@class,"Dropdown") or contains(@class,"select") or contains(@class,"Input") or contains(@class,"input")][1]').click(); await sleep(1500); await ems.shot('19-filter');
await page.getByText('Today', {exact: true}).last().click().catch(e=>log('no today ' + e.message.slice(0,100))); await sleep(2000); const q = page.getByRole('button', {name: 'Query'}); if (await q.count()) await q.first().click(); await sleep(8000); page.off('request', h);
log(got.length, (got[0]||'').slice(0,500)); await ems.shot('19-filtered');
