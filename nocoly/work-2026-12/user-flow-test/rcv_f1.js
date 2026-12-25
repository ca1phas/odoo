await ems.list('Leads','All Opportunities'); await page.waitForTimeout(2500);
const tot=async()=>{ await page.waitForTimeout(2500); return (await page.getByText(/^Total \d+/).first().innerText().catch(()=>'?')); };
const reqs=[]; const on=r=>{ if(/GetFilterRows$/.test(r.url())) { try{ const d=JSON.parse(r.postData()); reqs.push(JSON.stringify((d.fastFilters||[]).map(f=>f.values))); }catch(e){} } }; page.on('request',on);
log('start',await tot(), 'query buttons', await page.getByText(/^(Query|查询)$/).count());
await page.mouse.click(760,105); await page.waitForTimeout(1500);
const opt=page.locator('.RelateRecordListItem:visible, .hap-select-item-option:visible, .ant-select-item-option:visible').filter({hasText:'TEST UAT CRM Klang Valley'}).first(); log('opt',await opt.count()); await ems.shot('rcv-f1'); await opt.click(); await page.waitForTimeout(700); await page.mouse.click(1300,62); log('one team',await tot()); await ems.shot('rcv-f2');
log(reqs.join(' ')); page.off('request',on);
