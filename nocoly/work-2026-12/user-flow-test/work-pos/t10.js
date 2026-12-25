await T.f().locator('.absolute.inset-0 button').filter({hasText:'✕'}).first().click(); await sleep(500);
log('cash', (await sell([['Tea',1]],'Cash')).slice(0,330));
log('card', (await sell([['Mug',2]],'Card')).slice(0,250));
await preset('TEST UAT POS Returns'); await sleep(2500);
log('refund', (await refund('00426')||'').slice?.(0,300)); await sleep(1500);
log('preset now', await T.f().evaluate(()=>[...document.querySelectorAll('select')].map(s=>s.options[s.selectedIndex].text)), (await order()).slice(0,260));
log(await payout([['Cash']]), 'ok', await outOk()); log((await doneRefund()).slice(0,300)); await nextOrder();
