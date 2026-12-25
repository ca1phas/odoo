const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const e=[];p.on('pageerror',x=>e.push(String(x)));p.on('console',m=>m.type()==='error'&&e.push(m.text()));
const R='/tmp/claude-0/s/904649822862/scratchpad/report/';
await p.goto('http://127.0.0.1:8912/index.html');await p.waitForTimeout(1000);console.log(await p.evaluate(()=>document.getElementById('sum').innerText));
await p.goto('http://127.0.0.1:8912/index.html#p-WMSB-B8');await p.waitForTimeout(900);await p.screenshot({path:R+'g1.jpg',type:'jpeg',quality:60});
await p.goto('http://127.0.0.1:8912/index.html#findings-crm');await p.waitForTimeout(700);console.log(await p.evaluate(()=>[...document.querySelectorAll('#sp option')].map(o=>o.textContent).join(' | ')));
await p.selectOption('#sp','open');await p.waitForTimeout(400);console.log(await p.evaluate(()=>document.getElementById('np').innerText+' / '+document.querySelectorAll('#lp details').length));
await p.setViewportSize({width:390,height:800});await p.goto('http://127.0.0.1:8912/index.html#p-PRJ-B17');await p.waitForTimeout(900);console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:R+'g2.jpg',type:'jpeg',quality:60});console.log('errors',e);await b.close()})();
