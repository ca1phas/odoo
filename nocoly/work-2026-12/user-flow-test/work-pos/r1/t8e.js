log(await onHand('Mug','Honey'));
await nextOrder(); await T.f().locator('button').filter({hasText:'POS/2026/00113'}).first().click(); await sleep(3500); const w=await T.win(); log(w.slice(0,700));
log(await T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 input')].map(i=>[i.type,i.value,i.placeholder,(i.closest('label,div')||{}).innerText]).slice(0,12)));
