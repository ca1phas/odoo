const out = {};
await ems.list('Personal Stages', 'My Tasks'); await sleep(6000); const cols = ems.page.locator('.boardDataRecordListWrap'); out.columns = await cols.count(); out.cards = await ems.page.locator('.boardDataRecordItemWrap').count();
out.mine = (await api.find('Personal Stages', '', ['User', 'Stage'], {where: {'User': 'Boon Hong Chai (Travis)'}}).catch(e => String(e).slice(0, 150))).length;
await ems.shot('masterr-mytasks');
await ems.list('Activities', 'My Activities'); await sleep(5000); const t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); out.act = (t.match(/(Scheduled|Done|Cancelled) ?\(?\d+\)?/g) || []).slice(0, 8); out.total = t.match(/Total ?\d+[^A-Za-z]{0,10}/)?.[0]; await ems.shot('masterr-myact');
return out;
