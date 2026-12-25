await T.open(TILL); await T.click('No open session: open one',false); await sleep(1500); log(await T.win()); await ems.shot('fix-open');
log(await T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 button, .absolute.inset-0 input')].map(b=>b.tagName+':'+(b.innerText||b.placeholder||b.value)).join(' | ')));
