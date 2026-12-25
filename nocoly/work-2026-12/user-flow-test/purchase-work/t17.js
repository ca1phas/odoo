await ems.list('Purchase Orders','Requests for Quotation'); await new Promise(r=>setTimeout(r,2500)); await ems.shot('b17a');
const q=page.locator('.quickFilterWrap, [class*=quickFilter]').first(); log((await q.innerText().catch(()=>'')).slice(0,400));
