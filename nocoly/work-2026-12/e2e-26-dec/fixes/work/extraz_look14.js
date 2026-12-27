const fs = process.getBuiltinModule('fs'), out = 'tmp/extraz/out.txt'; const put = (...a) => fs.appendFileSync(L.ROOT + '/' + out, a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
const p = ems.page;
const PG = JSON.parse(fs.readFileSync(L.ROOT + '/tmp/extraz/pg.json', 'utf8')); const o = {};
for (const k of ['date', 'forecast']) { await p.goto(`${L.BASE}/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/${PG[k][1]}/${PG[k][0]}`, {waitUntil: 'domcontentloaded', timeout: 45000}); for (let i = 0; i < 20; i++) { await sleep(1000); if (await p.getByText(/Figures made at/).count()) break; } o[k] = (await p.getByText(/Figures made at/).allInnerTexts())[0] || ''; }
fs.writeFileSync(L.ROOT + '/tmp/extraz/last.json', JSON.stringify(o));
