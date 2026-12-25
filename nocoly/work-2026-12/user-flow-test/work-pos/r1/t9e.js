for(let i=0;i<20;i++){ if(!/Opening a session/.test(await T.win())) break; await sleep(1000); } let w=await T.win(); log(w.slice(0,500));
log(await T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 button')].map(b=>b.innerText+(b.disabled?'(off)':'')).join(' | ')));
log(await T.f().evaluate(()=>[...document.querySelectorAll('.absolute.inset-0 input')].map(i=>[i.type,i.value,i.placeholder]).slice(0,12)));
