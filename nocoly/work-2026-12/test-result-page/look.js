// short look at the built page: script errors, sideways scrolling, targets, screenshots
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'site'), T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0])); fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return} r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(b)})}).listen(0,'127.0.0.1',async()=>{
 const base=`http://127.0.0.1:${srv.address().port}/`; const b=await chromium.launch({args:['--disable-dev-shm-usage','--disable-gpu']}); const bad=[];
 const shots=process.argv[2]||'';
 for(const [w,h,scheme] of [[1280,800,'light'],[360,740,'dark']]){
  const c=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme,deviceScaleFactor:1}); const p=await c.newPage();
  p.on('console',m=>{if(['error','warning'].includes(m.type())) bad.push(w+' '+m.text())}); p.on('pageerror',e=>bad.push(w+' '+e)); p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')) bad.push(r.status()+' '+r.url())});
  for(const r of ['','#modules','#flows','#flows-crm','#f-CRM-09','#findings-finance','#p-PRJ-B12','#rest-pos']){
   await p.goto('about:blank'); await p.goto(base+r,{waitUntil:'load'}); await p.waitForFunction(()=>document.querySelectorAll('#chart li').length>1,null,{timeout:30000}); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(250);
   const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth; const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>W+1&&!e.closest('nav.tabs')&&!e.closest('[hidden]')}).slice(0,4).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right)); const small=[...document.querySelectorAll('a,button,select,input,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height<43.5&&!e.closest('p')}).slice(0,4).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().height)+' '+e.textContent.slice(0,30)); return {sw:document.documentElement.scrollWidth,W,over,small,y:Math.round(scrollY)}});
   console.log(w,r||'/',JSON.stringify(o)); if(shots) await p.screenshot({path:path.join(__dirname,`shot-${w}-${r.slice(1)||'top'}.png`)});
  } await c.close(); }
 console.log('errors',bad.length,bad.slice(0,8)); await b.close(); srv.close()});
