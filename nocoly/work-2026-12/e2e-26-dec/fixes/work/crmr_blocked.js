const tpl = 'TEST 26DEC PRJ r2 Survey', design = '56972efd-3bab-442d-9214-57dc1a31db6c', p = ems.page;
// Blocked By of a saved task: the dialog «Relate existing» searched for a word -> how many lines carry it, nothing is chosen
const dialog = async word => { const bb = p.locator('.customFormItem:has(.controlLabelName[title="Blocked By"]):visible, .relateRecordBlock:visible').last(); await p.locator('.relateRecordBtnDropIcon:visible').last().click(); await sleep(1200); await p.locator('.hap-dropdown:visible li').filter({hasText: /Relate existing/i}).first().click(); await sleep(2500); const d = p.locator('.hap-modal:visible').last(), i = d.locator('input').first(); await i.fill(word); await i.press('Enter'); await sleep(3500); const n = await d.getByText(word, {exact: true}).count(), t = (await d.innerText()).replace(/\s+/g, ' ').slice(0, 160); await p.keyboard.press('Escape'); await sleep(800); return n + ' | ' + t; };
await ems.open('Tasks', design, 'Template Tasks'); await sleep(1500);
const tabs = await p.locator('.tabItem:visible, [role=tab]:visible').allInnerTexts(); log('tabs', tabs.map(x => x.trim()).join(', ').slice(0, 300));
await ems.tab('Blocked By').catch(e => log('no tab', String(e).slice(0, 100))); await sleep(1200);
log('Blocked By, same template:', await dialog(tpl).catch(e => String(e).slice(0, 200)));
await p.keyboard.press('Escape').catch(() => {}); await ems.open('Tasks', design, 'Template Tasks'); await sleep(1500); const Till = process.mainModule.require(process.mainModule.path + '/till.js')(ems, api, L);
log('Parent Task shown', await ems.visible('Parent Task').catch(() => '?')); log('Parent Task offers the survey:', JSON.stringify(await Till.offers('Parent Task', tpl).catch(e => String(e).slice(0, 200))).slice(0, 300));
