const fs=require('fs');
const a=fs.readFileSync(process.argv[2],'utf8'), b=fs.readFileSync(process.argv[3],'utf8');
// tokens: string literals and identifiers longer than 3
const toks=s=>{const m=new Map();for(const t of s.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[A-Za-z_$][\w$]{4,}/g)||[])m.set(t,(m.get(t)||0)+1);return m};
const A=toks(a),B=toks(b);const onlyA=[],onlyB=[];
for(const [t,n] of A){const d=n-(B.get(t)||0);if(d>0)onlyA.push([d*t.length,d,t.slice(0,300)])}
for(const [t,n] of B){const d=n-(A.get(t)||0);if(d>0)onlyB.push([d*t.length,d,t.slice(0,300)])}
const show=x=>x.sort((p,q)=>q[0]-p[0]).slice(0,14).map(x=>x[1]+'x '+x[2]).join('\n');
console.log('ONLY LIVE',onlyA.length,'\n'+show(onlyA));console.log('\nONLY MINE',onlyB.length,'\n'+show(onlyB));
const cssOf=s=>{const i=s.indexOf('--tw-border-spacing-x');const st=s.lastIndexOf('i.push([e.id',i);const st2=s.lastIndexOf('.push([e.id',i);const e=s.indexOf('",""]',i);return [st2,e,e-st2]};
console.log('css block',cssOf(a),cssOf(b));
