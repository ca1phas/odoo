const A='https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; const RO='6b201b3e'; const m=await ems.sheet?0:0;
await page.goto(A+'/6b2017357d1d8660ac2b871b/'+'6b20174da62994a5e39a4485',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(9000);
log('old address →',page.url().replace(A,''),'| title',(await page.title()));
const side=()=>page.evaluate(()=>{const n=[...document.querySelectorAll('div')].find(d=>d.getBoundingClientRect().left<5&&d.getBoundingClientRect().width>150&&d.getBoundingClientRect().width<340&&d.scrollHeight>d.clientHeight+200); return n?n.innerText.replace(/\n+/g,' | ').slice(0,1500):'?'});
const t=await side(); const i=t.indexOf('Repair'); log('sidebar around Repair:',t.slice(Math.max(0,i-60),i+260));
const el=page.locator('text="Repair Orders"').first(); log('Repair Orders shown in the sidebar:',await el.isVisible().catch(()=>false)); if(await el.count()) await el.scrollIntoViewIfNeeded().catch(()=>{}); await page.waitForTimeout(800);
await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/nav/repair.png',clip:{x:0,y:0,width:900,height:900}});
