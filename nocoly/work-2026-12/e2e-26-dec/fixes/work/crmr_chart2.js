// without a search: are the three on the chart, one under the other?
const p = ems.page, ids = ['4fb90030-2359-4028-9c44-e9971bdeb231', 'acca9208-2b16-48e8-9a7b-67b7b3fc8ced', 'f9daaae0-57e2-4617-8898-88d4fc361ce4'];
await ems.list('Employees', 'Organisation Chart'); await sleep(4000);
const state = () => p.evaluate(ids => { const f = (a) => document.getElementById(a.join('-')); const o = {}; for (const [n, a] of [['Lim', ids.slice(0, 1)], ['Grace', ids.slice(0, 2)], ['Harun', ids]]) { const e = f(a); o[n] = e ? 'node, ' + ((e.innerText || '').replace(/\s+/g, ' ').slice(0, 40) || 'not drawn yet') : 'no node'; } return JSON.stringify(o); }, ids);
const level = async l => { await p.getByText(/^(Expand|Level \d)$/).last().click({force: true, timeout: 5000}).catch(() => 0); await sleep(900); await p.getByText(l, {exact: true}).last().click({force: true, timeout: 5000}).catch(() => 0); await sleep(6000); };
log('opens with', await p.getByText(/^(Expand|Level \d)$/).last().innerText().catch(() => '?'), await state()); await level('Level 3'); log('level 3', await state());
for (const [n, k] of [['Lim', 1], ['Grace', 2], ['Harun', 3]]) { const there = await p.evaluate(id => { const e = document.getElementById(id); if (e) e.scrollIntoView({block: 'center', inline: 'center'}); return !!e; }, ids.slice(0, k).join('-')); await sleep(3500); log('scrolled to', n, there, await state()); }
await ems.shot('crmr-chart2');
