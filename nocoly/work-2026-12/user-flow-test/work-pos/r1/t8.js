const mug=await exact('Product Variants','Product','TEST UAT POS Mug',['Barcode']).catch(e=>e.message); log(mug);
log((await T.open(TILL)).slice(0,220));
const scn=async c=>{ await T.f().evaluate(()=>{ if(document.activeElement) document.activeElement.blur(); window.focus(); }); await T.f().locator('body').click({position:{x:640,y:4}}).catch(()=>{}); await page.keyboard.type(c,{delay:8}); await page.keyboard.press('Enter'); await sleep(500); return (await T.toast()); };
log(await scn('9551234560062')); log(await scn(mug.Barcode||'x')); log(await scn('9551234560062')); log(await scn('9559999999999'));
log((await T.text()).slice(0,900)); await ems.shot('g8-till');
