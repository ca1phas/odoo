log((await T.open(TILL)).slice(0,260)); 
if(/No open session/.test(await T.text())) { await T.click('No open session',false); await sleep(1500); log(await T.win()); await ems.shot('b9_open'); }
