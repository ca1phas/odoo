const N = 'TEST 26DEC HR r2 Lim Wei', p = ems.page; await ems.list('Employees', 'Organisation Chart'); await sleep(3000); await ems.listRows(N); await sleep(4000);
const names = async () => [...new Set((await p.evaluate(() => document.body.innerText)).match(/TEST 26DEC HR r2 (Lim Wei|Grace Tan|Harun Ali)/g) || [])].join(' > ');
log('at first', await names());
for (const lv of ['Level 3', 'Level 5']) { const e = p.locator('.foldAllWrap, .levelName, [class*=foldAll]').last(); await p.getByText(/^(Expand|Level \d)$/).last().click({force: true, timeout: 5000}).catch(x => log('open list', String(x).slice(0, 90))); await sleep(900); await p.getByText(lv, {exact: true}).last().click({force: true, timeout: 5000}).catch(x => log(lv, String(x).slice(0, 90))); await sleep(5000); log(lv, await names()); }
await ems.shot('crmr-chart');
