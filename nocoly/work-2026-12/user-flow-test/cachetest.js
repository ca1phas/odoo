const { chromium } = require('playwright'); const fs=require('fs'); const cp=require('child_process');
const APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', U=`https://www.nocoly.com/app/${APP}/6ab09897e43d174ab3752d7b/6ab09897e43d174ab3752d7f/row/5fd7d585-18b0-46de-9867-ed299f65cbe1`;
const cpu=pid=>{let s=0; const all=cp.execSync('ps -eo pid,ppid').toString().trim().split('\n').slice(1).map(l=>l.trim().split(/\s+/).map(Number)); const kids=[pid]; for(let i=0;i<kids.length;i++) all.forEach(([p,pp])=>{if(pp===kids[i]) kids.push(p)}); for(const p of kids){try{const f=fs.readFileSync(`/proc/${p}/stat`,'utf8').split(')').pop().trim().split(' '); s+=+f[11]+ +f[12];}catch(e){}} return s/100;};
async function run(route){
  const srv=await chromium.launchServer({args:['--disable-dev-shm-usage']}); const b=await chromium.connect(srv.wsEndpoint()); const c=await b.newContext({viewport:{width:1600,height:1100}}); await c.addCookies([{name:'i18n_langtag',value:'en',domain:'.nocoly.com',path:'/'}]);
  if(route) await c.route(/google-analytics|googletagmanager|clarity\.ms|hm\.baidu/, r=>r.abort());
  const p=await c.newPage(); let bytes=0,cached=0,n=0; p.on('response',r=>{n++; if(r.fromServiceWorker()) cached++;}); const cdp=await c.newCDPSession(p); await cdp.send('Network.enable'); cdp.on('Network.loadingFinished',e=>bytes+=e.encodedDataLength); cdp.on('Network.requestServedFromCache',()=>cached++);
  const out=[]; for(let i=0;i<3;i++){ bytes=0;cached=0;n=0; const t=Date.now(),c0=cpu(srv.process().pid); await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForSelector('.customFormItem',{timeout:40000}); await p.waitForTimeout(1500); out.push(`${((Date.now()-t)/1000).toFixed(1)}s cpu ${(cpu(srv.process().pid)-c0).toFixed(1)}s ${(bytes/1e6).toFixed(1)}MB cached ${cached}/${n}`); }
  await srv.close(); return out;
}
(async()=>{ const k=process.argv[2]==='route'; console.log(k?'with the block (now):':'without the block:', (await run(k)).join(' | ')); })();
