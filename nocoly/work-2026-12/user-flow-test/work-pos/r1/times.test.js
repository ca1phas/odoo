const fs=require('fs');const s=fs.readFileSync('work-pos/r1/new9.jsx.out.js','utf8');const g=(n)=>{const m=s.match(new RegExp('^function '+n+'\\([\\s\\S]*?^\\}|^function '+n+'\\(.*\\}$','m'));return m[0]};
const pad=s.match(/^(const pad2.*|function pad2.*)$/m)[0], nm=s.match(/^(const num .*|function num\(.*)$/m); 
const f=new Function(pad+';'+(nm?nm[0]:'')+';'+g('stamp')+';'+g('minutes')+';'+g('timesOf')+';return {timesOf,minutes}')();
const now=new Date(2026,11,25,14,50,10); // Friday
let r=f.timesOf({every:20,days:[4,6],from:f.minutes('09:00',0),to:f.minutes('17:00:00',1439)},now); console.log(JSON.stringify(r.map(d=>[d.name,d.day,d.times.length,d.times[0],d.times[d.times.length-1]])));
r=f.timesOf({every:0,days:[],from:0,to:1439},now); console.log(r.every(d=>!d.times.length)); r=f.timesOf({every:20,days:[],from:0,to:1439},now); console.log(r[0].times.length,r[1].times.length);
