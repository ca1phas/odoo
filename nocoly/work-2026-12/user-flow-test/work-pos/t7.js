const O='53c5e2e0-4409-4200-bfde-4f133e667230';
log(await page.evaluate(()=>[...document.querySelectorAll('.hap-modal,.hap-popover,.mui-dialog-container')].filter(e=>e.offsetParent||e.getClientRects().length).map(e=>e.innerText.slice(0,200))));
const b=page.locator('.hap-modal:visible button').filter({hasText:/^(OK|Delete|Confirm)$/}).last(); if(await b.count()) await b.click(); await sleep(7000); await ems.shot('fix-u3');
log(await api.related('POS Orders',O,'POS Payments',['Payment Reference']), await api.get('POS Orders',O,['Status','Amount Paid','Balance Due']));
log(await api.get('Counted by Method','6219b631-55e0-40ed-8592-736407874cc5',['Expected']));
await ems.open('POS Orders',O); log(await ems.press('Cancel Order',{confirm:true})); await sleep(3000); log(await api.get('POS Orders',O,['Status']));
