await ems.open('Invoices','a48ba35a-8862-4753-bb82-98c156b293e4'); await sleep(3000); log((await ems.buttons()).map(b=>b.name).join(', '));
const g=await api.get('Invoices','a48ba35a-8862-4753-bb82-98c156b293e4',['Number','Status','Journal','Total','Amount Due','Payment Status','Accounting Date']); log(JSON.stringify(g));
const t=await page.evaluate(()=>document.body.innerText.replace(/\s+/g,' ')); log((t.match(/.{0,120}(INV|TFS|RINV|PSPT|PTF)\/20\d\d\/\d+.{0,80}/g)||[]).slice(0,6).join('\n'));
