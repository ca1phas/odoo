const sl=n=>new Promise(r=>setTimeout(r,n)); await P.dash('P00297').catch(e=>log(String(e).slice(0,150)));
const h=page.getByText('On-time deliveries').first(); await h.scrollIntoViewIfNeeded().catch(e=>log(String(e).slice(0,100))); await sl(5000); await ems.shot('b16');
const t=await page.evaluate(()=>document.body.innerText); const i=t.indexOf('On-time deliveries'); log(t.slice(t.indexOf('Row Summary',i),i+2400).replace(/\n/g,' | '));
