const sl=n=>new Promise(r=>setTimeout(r,n)); const o=(await api.find('Purchase Orders','P00213',['Order Reference']))[0];
await ems.open('Purchase Orders',o._rowid,'Requests for Quotation'); await sl(1500); await page.locator('.icon-print:visible').first().click(); await sl(1500);
const m=page.getByText('Request for Quotation',{exact:true}); const n=page.getByText(/^(Request for Quotation|Purchase Order)$/); 
const [np]=await Promise.all([page.context().waitForEvent('page',{timeout:20000}),m.last().click()]);
await np.waitForLoadState('load').catch(()=>{}); await sl(8000);
const [d]=await Promise.all([np.waitForEvent('download',{timeout:30000}).catch(()=>null),np.mouse.click(1481,27)]);
if(d){await d.saveAs('/tmp/claude-0/s/904649822862/scratchpad/uat/purchase-work/docx/rfq.docx');log('saved');}else log('no download'); await np.close();
