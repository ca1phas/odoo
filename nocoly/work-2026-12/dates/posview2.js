// hide hide Point of Sale 6aebdcdffe0c0b51fb913b7f
const U="https://www.nocoly.com/worksheet/6ae057d18b55cec05722b722/view/6aebdcdffe0c0b51fb913b7f";
const got=[]; const on=r=>{ if(/6aebdcdfec7a57863c7f6d32/.test(r.url())) got.push(r.url()); }; page.on('response',on);
await page.goto('https://www.nocoly.com/favicon.ico').catch(()=>{}); await page.evaluate(()=>{ for(const k of Object.keys(localStorage)) if(/customViewDebugUrl/.test(k)) localStorage.removeItem(k); }); await page.goto(U,{waitUntil:'domcontentloaded'}); await page.waitForTimeout(12000); log(JSON.stringify(got)); page.off('response',on);
