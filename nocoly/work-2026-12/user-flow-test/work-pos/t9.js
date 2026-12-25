log((await T.open(TILL)).slice(0,160));
log('keys', await T.f().evaluate(()=>[...document.querySelectorAll('.grid-cols-4 button')].map(b=>b.innerText+(b.disabled?'(off)':'')).join(' ')));
await preset('TEST UAT POS Returns').catch(e=>log(e.message.slice(0,200))); await sleep(2500); log('toast',await T.toast()); log((await T.win()).slice(0,300)); await ems.shot('fix-ret');
log(await T.f().evaluate(()=>[...document.querySelectorAll('select')].map(s=>s.options[s.selectedIndex].text)));
