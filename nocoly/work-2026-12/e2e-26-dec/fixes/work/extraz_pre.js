const fs = process.getBuiltinModule('fs'), out = 'tmp/extraz/out.txt'; const put = (...a) => fs.appendFileSync(L.ROOT + '/' + out, a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
const p = ems.page;
