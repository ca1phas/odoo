const path = require('path'), root = path.dirname(path.dirname(process.argv[2]));
const parser = require(root + '/@babel/parser'), traverse = require(process.argv[2]).default, fs = require('fs');
for (const f of process.argv.slice(3)) {
  const ast = parser.parse(fs.readFileSync(f, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  let g = [], unused = [];
  traverse(ast, { Program: { exit(p) { g = Object.keys(p.scope.globals); } }, Scope(p) { for (const [n, b] of Object.entries(p.scope.bindings)) if (!b.referenced && b.kind !== 'param') unused.push(n + ':' + (b.identifier.loc ? b.identifier.loc.start.line : '')); } });
  console.log(path.basename(f), 'globals:', g.join(' '), '| never read:', [...new Set(unused)].join(' '));
}
