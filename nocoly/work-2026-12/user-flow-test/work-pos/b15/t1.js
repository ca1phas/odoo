globalThis.pickRec=async(id,nums)=>{ await ems.open('Journal Items',id); await ems.press('Reconcile',{confirm:false}); const out=[];
 for(const n of nums){ const m=page.locator('.hap-modal:visible').last(); await m.locator('.hap-select').first().click(); await sleep(400); await sleep(2000); const o=page.getByText(n,{exact:false}).filter({visible:true}); out.push([n,await o.count()]); await o.first().click(); await sleep(500);} 
 const m=page.locator('.hap-modal:visible').last(); await m.locator('text=Reconcile').first().click(); await sleep(300); await ems.shot('b15_window'); out.push((await m.innerText()).replace(/\s*\n\s*/g,' · ')); await m.locator('button').filter({hasText:/^OK$/}).click(); await sleep(1500); out.push(await ems.msgs()); return out; };
globalThis.JF=['Number','Debit','Credit','Residual Amount','Matching #','Reconcile With'];
const P='adb0721b-713b-4f15-be92-a39fb9104e90',S='4044334a-5851-4fcc-ad4b-f182c59357bc';
log(J(await pickRec(P,['POSC/2026/00022'])));
for(let i=0;i<25;i++){ const x=await api.get('Journal Items',P,JF); if(x['Matching #'] && !x['Reconcile With']) break; await sleep(1500);} log(J(await api.get('Journal Items',P,JF)),J(await api.get('Journal Items',S,JF)));
