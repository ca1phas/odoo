const D='/tmp/claude-0/s/904649822862/scratchpad/dates/';
await page.setViewportSize({width:1440,height:1000}); await page.goto('https://www.nocoly.com/worksheet/6b2ad4f960452c88e555ba8b'); await page.waitForTimeout(6000);
const box=page.locator('text=TEST DATES 2026-02-03 18:30:15').first(); log('record in the list', await box.count()); await box.click({timeout:8000}).catch(e=>log('click',e.message.slice(0,80))); await page.waitForTimeout(4500);
const read=()=>page.evaluate(()=>{ const out={}; document.querySelectorAll('.customFormItem').forEach(e=>{ const l=(e.querySelector('.customFormItemLabel,.controlLabelName')||{}).innerText||''; if(/^TEST /.test(l.trim())){ const i=e.querySelector('input'); out[l.trim()]=i?i.value:(e.querySelector('.customFormItemControl')||e).innerText.trim().slice(0,120); } }); return out; });
log(JSON.stringify(await read(),null,1)); await page.screenshot({path:D+'form.jpg',type:'jpeg',quality:70});
