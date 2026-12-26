S.names = S.names || {enq: T.name('deck enquiry')}; const N = S.names, kedai = T.from('E2E-MASTER-01').names.co, ME = 'Boon Hong Chai (Travis)';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const PAGES = ['CRM','Sales','Point of Sale','Purchase','Inventory','Manufacturing','Repairs','Maintenance','Fleet','Invoicing','Expenses','Employees','Time Off','Recruitment','Project','Contacts'];
const columns = f => f.evaluate(() => [...document.querySelectorAll('.dk-col')].map(c => ({name: (c.querySelector('h3') || {}).innerText || '', bar: ((c.querySelector('.dk-bar') || {}).innerText || '').replace(/\s+/g, ' '), cards: [...c.querySelectorAll('.dk-card:not(.ghost)')].map(a => a.innerText.replace(/\s+/g, ' ')), more: !!c.querySelector('button.dk-btn.block')})));
const column = async (f, name) => { for (let i = 0; i < 10; i++) { const b = f.locator('.dk-col', {has: f.locator('h3', {hasText: new RegExp('^' + name + '$')})}).locator('button.dk-btn.block'); if (!(await b.count())) break; await b.first().click(); await sleep(600); } return (await columns(f)).find(c => c.name === name); };
const shownSum = t => { const m = t.match(/RM\s*([\d,.]+)\s*([kM]?)/); return m ? Number(m[1].replace(/,/g, '')) * (m[2] === 'k' ? 1000 : m[2] === 'M' ? 1e6 : 1) : NaN; };
const cardSum = col => col.cards.reduce((a, t) => a + num((t.match(/RM\s*[\d,]+\.\d\d/) || ['0'])[0]), 0);
