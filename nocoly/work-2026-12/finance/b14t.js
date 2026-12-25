globalThis.B14 = (ems,api,sleep,log)=>{ const p=ems.page; const o={};
 o.openShare=async(id,word,view='Bills')=>{ await ems.open('Invoices',id,view); await sleep(2000); await p.mouse.move(600,900); for(let i=0;i<14;i++){await p.mouse.wheel(0,500);await sleep(150);} await sleep(800); const c=p.getByText(word).last(); const b=await c.boundingBox(); await p.mouse.move(b.x+60,b.y+8); await sleep(600);
  const dots=await p.evaluate(y=>[...document.querySelectorAll('.icon-more_horiz')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&Math.abs(r.y+r.height/2-y)<22&&r.x<120}).length,b.y+8); const add=await p.locator('button:visible, .Button:visible, span:visible').filter({hasText:/^Distribution$/}).count();
  await p.mouse.click(b.x+40,b.y+8); await sleep(3500); return {dots,add,buttons:await ems.buttons().catch(e=>e.message.slice(0,80))}; };
 o.lines=async(id)=>{ const l=await api.find('Analytic Lines','recheck B13 rent',['Description','Amount','Account','Date']).catch(e=>e.message); return l.rows||l; };
 return o; };
