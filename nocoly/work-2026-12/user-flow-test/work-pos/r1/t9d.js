await T.click('Open a session',false); for(let i=0;i<20;i++){ await sleep(1000); if(/count|Opening/i.test(await T.win())) break; } log((await T.win()).slice(0,400));
const ins=T.f().locator('.absolute.inset-0 input'); log(await ins.count()); 
log(await T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 button')].map(b=>b.innerText+(b.disabled?'(off)':'')).join(' | ')));
