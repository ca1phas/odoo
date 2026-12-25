const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const e=[];p.on('pageerror',x=>e.push(String(x)));p.on('console',m=>{if(m.type()==='error')e.push(m.text())});
await p.goto('http://127.0.0.1:8911/index.html');await p.waitForTimeout(1500);await p.screenshot({path:'../f1.jpg'.replace('..','/tmp/claude-0/s/904649822862/scratchpad/report'),type:'jpeg',quality:60});
console.log(await p.evaluate(()=>document.getElementById('sum').innerText));
await p.goto('http://127.0.0.1:8911/index.html#f-WMS-24');await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/report/f2.jpg',type:'jpeg',quality:60});
await p.goto('http://127.0.0.1:8911/index.html#f-WMSB-B8');await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/report/f3.jpg',type:'jpeg',quality:60});
const t=await p.evaluate(()=>document.body.innerText);console.log('未复查 options',(t.match(/未复查（\d+）/)||['none'])[0],'| 未测完 left',(t.match(/未测完/g)||[]).length,'| errors',e);
await p.setViewportSize({width:390,height:800});await p.goto('http://127.0.0.1:8911/index.html');await p.waitForTimeout(800);console.log('phone overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await b.close();})();
