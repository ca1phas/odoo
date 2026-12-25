await T.click('Open a session'); await sleep(2500); log(await T.win());
log(await T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 button, .absolute.inset-0 input')].map(b=>b.tagName+':'+(b.innerText||b.placeholder)+'='+(b.value||'')).join(' | ')));
