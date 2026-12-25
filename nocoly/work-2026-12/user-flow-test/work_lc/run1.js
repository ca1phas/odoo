globalThis.wf=async(f,s=15,g=500)=>{const t=Date.now(); while(Date.now()-t<s*1000){ if(await f().catch(()=>false)) return true; await page.waitForTimeout(g);} return false;};
globalThis.toMap=async(file,view)=>{ await page.goto('about:blank'); await ems.list('Attribute Values',view||'Attribute Values'); await page.waitForTimeout(1500); await page.locator('.importEntry').first().click(); await page.waitForTimeout(900);
  const li=page.locator('.hap-dropdown:visible li').filter({hasText:/Import Excel/}).first(); if(await li.count()) await li.click(); await wf(async()=>await page.locator('input[type=file]').count()>0); await page.locator('input[type=file]').first().setInputFiles(file);
  globalThis.M=()=>page.locator('.hap-modal:visible').last(); globalThis.nx=async re=>{ await wf(async()=>re.test(await M().innerText()),20,400); await page.waitForTimeout(700); await M().locator('button').filter({hasText:/Next/}).last().click(); await page.waitForTimeout(900); };
  await nx(/Completed/); await nx(/select content/i); await wf(async()=>/mapping/i.test(await M().innerText()),20,400); await page.waitForTimeout(1500); return (await M().innerText()).replace(/\s+/g,' '); };
globalThis.doImport=async(file,map)=>{ await toMap('/tmp/claude-0/s/904649822862/scratchpad/uat/work_lc/'+file); if(map) await map(); const t=(await M().innerText()).replace(/\s+/g,' ').slice(38,330);
  await M().locator('button').filter({hasText:/Start Import/}).click(); await page.waitForTimeout(1500); await M().locator('button').filter({hasText:/^\s*OK\s*$/}).last().click(); await page.waitForTimeout(4500); return new Date(Date.now()+288e5).toISOString().slice(11,19)+' '+t; };
log(await doImport('impok.xlsx')); await ems.shot('lc-impok');
log(await doImport('imp1.xlsx'));
