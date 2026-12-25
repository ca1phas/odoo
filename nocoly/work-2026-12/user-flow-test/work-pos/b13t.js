const pm=L.wsMeta('POS Payments'); if(!pm.views.some(v=>v.name==='Unpaid Orders')) pm.views.push({viewId:'6b2de56f60452c88e55a1c74',name:'Unpaid Orders',viewType:0});
const pays=await api.related('POS Orders','d8ab6986-a97e-46b7-babe-918d7acea1ea','POS Payments',['Payment Reference','Amount']); log(pays);
await ems.open('POS Payments', pays[0]._rowid, 'All'); await sleep(800);
const html=await page.evaluate(()=>[...document.querySelectorAll('.icon-more_horiz,.icon-more_vert,.icon-moreop,[class*=icon-more]')].map(e=>{const r=e.getBoundingClientRect();return e.className+' '+Math.round(r.x)+','+Math.round(r.y)+' '+(e.parentElement.className||'').toString().slice(0,80)}));
log(html); await ems.shot('fix-payrec');
