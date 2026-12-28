// without a search, level 3: which of ours are drawn once Lim stands in the middle
const p = ems.page, lim = '4fb90030-2359-4028-9c44-e9971bdeb231'; await ems.list('Employees', 'Organisation Chart'); await sleep(4000);
await p.getByText(/^(Expand|Level \d)$/).last().click({force: true, timeout: 5000}).catch(() => 0); await sleep(900); await p.getByText('Level 3', {exact: true}).last().click({force: true, timeout: 5000}).catch(() => 0); await sleep(6000);
await p.evaluate(id => { const e = document.getElementById(id); if (e) e.scrollIntoView({block: 'start', inline: 'center'}); }, lim); await sleep(4000);
log([...new Set((await p.evaluate(() => document.body.innerText)).match(/TEST 26DEC HR (r2 )?(Lim Wei|Grace Tan|Harun Ali)/g) || [])].join(', ')); await ems.shot('crmr-chart3');
