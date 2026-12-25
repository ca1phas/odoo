// every function and constant of src/till and of the register that carries the name of one in the live script: is its text the live one?
const fs = require('fs'), S = '/tmp/claude-0/s/904649822862/scratchpad/plugin_work/';
const live = fs.readFileSync(S + '_till_live.js', 'utf8').split('\n').map((l) => l.trim());
const has = new Set(live);
for (const f of ['src/till/names.js', 'src/till/sums.js', 'src/till/basics.js', 'src/POSTerminal.js']) {
  const lines = fs.readFileSync(S + f, 'utf8').split('\n').map((l) => l.replace(/^export /, '').trim()).filter(Boolean);
  const own = lines.filter((l) => !has.has(l));
  console.log(f, lines.length, 'lines,', lines.length - own.length, 'are the live script\'s,', own.length, 'are not');
  if (process.argv[2]) own.forEach((l) => console.log('   ', l.slice(0, 170)));
}
