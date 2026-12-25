const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e'; const W={ws:'Activity Plan Launches'};
await H.lnOpen(null); log(J(await ems.readForm(),400));
log('plan without about', J(await ems.fill({'Activity Plan':'TEST UAT CRM verify plan'},W).catch(e=>e.message),200)); await ems.closePop();
log('submit',J(await ems.submit(),300)); log(J(await ems.formErrors()));
const o=page.locator('body'); const {loc}=await ems.item('About'); log('about',(await loc.innerText()).slice(0,100).replace(/\n/g,'|')); await ems.shot('rcv-b13');
