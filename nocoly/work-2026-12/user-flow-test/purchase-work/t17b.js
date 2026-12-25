const cnt=async()=>{await new Promise(r=>setTimeout(r,2500));const [t,cells]=await page.evaluate(()=>[document.body.innerText,[...document.querySelectorAll('.cell')].map(e=>e.innerText.trim())]);const st=cells.filter(x=>/^(RFQ|RFQ Sent|To Approve|Purchase Order|Cancelled)$/.test(x));const o={};st.forEach(x=>o[x]=(o[x]||0)+1);const m=t.match(/Total\s*[\d,]+|[\d,]+\s*(rows|records|items)/g);return {o,m};};
await ems.list('Purchase Orders','Requests for Quotation'); log('all',await cnt());
const q=page.locator('.quickFilterWrap, [class*=quickFilter]').first();
await q.getByText('RFQ',{exact:true}).first().click(); log('RFQ',await cnt());
await q.getByText('RFQ Sent',{exact:true}).first().click(); log('RFQ+Sent',await cnt()); await ems.shot('b17b');
await q.getByText('RFQ',{exact:true}).first().click(); await q.getByText('RFQ Sent',{exact:true}).first().click(); 
await q.getByText('Expand').first().click().catch(()=>{}); await new Promise(r=>setTimeout(r,800)); log((await q.innerText()).replace(/\n/g,' | ').slice(0,300)); 
const b=q.getByText('Fully Billed',{exact:true}); if(await b.count()){await b.first().click(); log('Fully',await cnt());} await ems.shot('b17c');
