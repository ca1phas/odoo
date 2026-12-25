const fs=require('fs');
const a=fs.readFileSync('plugin_src/dist/bundle.js','utf8'), b=fs.readFileSync('plugin_work/dist/bundle.js','utf8');
console.log(a.length,b.length);
let i=0; while(a[i]===b[i]) i++; 
console.log('first diff',i,'\nA',JSON.stringify(a.slice(Math.max(0,i-60),i+160)),'\nB',JSON.stringify(b.slice(Math.max(0,i-60),i+160)));
const ver=s=>[...new Set([...s.matchAll(/version[:=]"(\d+\.\d+\.\d+[^"]*)"/g)].map(m=>m[1]))];
console.log('versions A',ver(a),'B',ver(b));
// split into css part and js part
const css=s=>{const m=s.match(/\*, ::before[\s\S]{0,200000}?\n@media print/);return m?m[0].length:0};
console.log('css',css(a),css(b));
const words=s=>new Set(s.match(/\.[a-z\\\[\]#0-9:%\/_-]+\s?\{/g)||[]);
const A=words(a),B=words(b); console.log('classes only in A',[...A].filter(x=>!B.has(x)).slice(0,30),'only in B',[...B].filter(x=>!A.has(x)).slice(0,60));
