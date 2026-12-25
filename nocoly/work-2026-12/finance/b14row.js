globalThis.rowMenu = async (ems, sleep, word) => { const p=ems.page; await p.mouse.move(600,900); for(let i=0;i<14;i++){ await p.mouse.wheel(0,500); await sleep(200);} await sleep(1500);
 const c=p.getByText(word,{exact:false}).last(); await c.scrollIntoViewIfNeeded(); const b=await c.boundingBox(); await p.mouse.move(b.x+60,b.y+8); await sleep(800);
 const ic=await p.evaluate(y=>[...document.querySelectorAll('[class*=icon-]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&Math.abs(r.y+r.height/2-y)<22&&r.x<1110&&r.x>32}).map(e=>[String(e.className).slice(0,90),Math.round(e.getBoundingClientRect().x+6),Math.round(e.getBoundingClientRect().y+6)]),b.y+8);
 return {b,ic}; };
