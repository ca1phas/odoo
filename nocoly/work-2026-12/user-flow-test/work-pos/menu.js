globalThis.UV='6b2de56f60452c88e55a1c74';
const pm=L.wsMeta('POS Payments'); if(!pm.views.some(v=>v.name==='Unpaid Orders')) pm.views.push({viewId:UV,name:'Unpaid Orders',viewType:0});
// text of the open drop-down menu
globalThis.menuText=async()=>page.evaluate(()=>[...document.querySelectorAll('.hap-dropdown,.hap-menu,.hap-trigger-popup,.ming.Menu,[class*=dropdown]')].filter(e=>e.offsetParent&&!/trigger/.test(e.className)).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).filter(Boolean).pop()||'(no menu)');
globalThis.recMenu=async()=>{ await page.locator('.moreBtn').last().click(); await sleep(900); const t=await menuText(); await page.mouse.click(700,5); await sleep(400); return t; };
globalThis.rowMenu=async(scope,nameRe)=>{ const r=scope.locator('.icon-more_horiz, .icon-task-point-more, .icon-moreop').filter({visible:true}); const n=await r.count(); return n; };
