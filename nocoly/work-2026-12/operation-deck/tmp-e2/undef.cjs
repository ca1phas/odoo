// names used but never declared or imported, per file (babel scope analysis)
const fs=require('fs'),path=require('path'); const root='/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/';
const find=(n)=>{ for (const d of [root+'node_modules/','/root/.npm/_npx/70db1dc30ef69039/node_modules/']) { try { return require(d+n); } catch(e){} } throw new Error('no '+n); };
const parser=find('@babel/parser'); const traverse=find('@babel/traverse').default;
const GLOBAL=new Set('Boolean window document localStorage caches Response JSON Object Array String Number Math Date Map Set Promise Error Intl setTimeout clearTimeout console process ResizeObserver URL URLSearchParams undefined NaN Infinity parseFloat parseInt isNaN encodeURIComponent decodeURIComponent RegExp Symbol fetch navigator'.split(' '));
const walk=(d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.js')?[path.join(d,e.name)]:[]);
let bad=0; for (const f of walk(root+'src')) { if (f.includes('/gen/')) continue; const ast=parser.parse(fs.readFileSync(f,'utf8'),{sourceType:'module',plugins:['jsx']}); traverse(ast,{Program(p){ const g=Object.keys(p.scope.globals).filter(n=>!GLOBAL.has(n)); if(g.length){bad++;console.log(path.relative(root,f),'undeclared:',g.join(' '));} for (const [n,b] of Object.entries(p.scope.bindings)) if(b.kind==='module'&&!b.referenced&&n!=='React') console.log(path.relative(root,f),'imported, not used:',n); }}); }
console.log(bad?'':'no undeclared names');
