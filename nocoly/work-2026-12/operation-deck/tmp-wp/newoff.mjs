import fs from 'node:fs'; import path from 'node:path';
const S='/tmp/claude-0/s/904649822862/scratchpad/'; const U=S+'uat/snap/'; process.removeAllListeners('warning'); process.on('warning',()=>{});
const menu=JSON.parse(fs.readFileSync(U+'menu.json')); const off={};
for(const m of menu.filter(x=>x.type===0)){ const f=U+'ws/'+m.id+'.json'; if(!fs.existsSync(f)) continue; const d=JSON.parse(fs.readFileSync(f)); const s=(d.info.switches||[]).find(x=>x.type===10); if(s&&!s.state) off[m.name]=1; }
console.log(Object.keys(off).join(', '));
const dir=S+'deck/wp/src/modules/'; for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.js')&&x!=='index.js')){ const m=(await import(dir+f)).default; if(!m||!m.actions) continue; for(const [k,a] of Object.entries(m.actions)) if(off[a.newWs||a.ws]&&a.create!==false&&!a.dash) console.log('offers New against the app:',m.key+'.'+k,a.newWs||a.ws); }
