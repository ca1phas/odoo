const J=(x,n=900)=>JSON.stringify(x).slice(0,n); const M='9f6e2324-06b1-4676-80f7-538d0893653e';
const view=async(n)=>{ await ems.list('Activities','All'); await page.waitForTimeout(1500); await page.goto(page.url().replace(/[0-9a-f]{24}([^0-9a-f]*)$/,'6b2dedfabb0a1fd6d9c6b9d6$1')); log(page.url().slice(-60)); await page.waitForTimeout(5000); await ems.shot(n); return page.evaluate(()=>[...document.querySelectorAll('.fc-event')].map(e=>{const td=e.closest('[data-date]'); return e.innerText.replace(/\s+/g,' ').slice(0,60)+' @'+(td?td.getAttribute('data-date'):'')+Math.round(e.getBoundingClientRect().x)}).filter(t=>/verify/.test(t))); };
log(J(await view('rcv-mc1')));
const w=await H.resch(M,{'Meeting Start':'2026-12-31 16:00','Meeting End':'2026-12-31 15:00'}); log('end before start',J(w),J(await ems.formErrors())); await ems.shot('rcv-rs');
await page.waitForTimeout(4000); log(J(await api.get('Activities',M,['Meeting Start','Meeting End','Due Date'])));
