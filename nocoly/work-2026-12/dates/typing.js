await page.setViewportSize({width:1440,height:950}); await page.goto('https://www.nocoly.com/worksheet/'+X.w+'/row/'+X.row,{waitUntil:'domcontentloaded'}); await page.waitForTimeout(6000);
const item=page.locator('.customFormItem',{has:page.locator('.customFormItemLabel, .controlLabelName',{hasText:new RegExp('^\\s*\\*?\\s*'+X.f+'\\s*$')})}).first(); await item.scrollIntoViewIfNeeded(); const inp=()=>item.locator('input').first();
log('at first:',await inp().inputValue());
for(const v of ['16/04/2027 01:02:03 PM','16/04/2027 01:02:03 P','16/04/2027 01:02:03 pm','16/04/2027 13:02:03','16/04/2027 01:02 PM','16/04/2027']){
  await inp().click(); await page.waitForTimeout(500); await page.keyboard.press('Control+A'); const seen=[];
  for(let i=0;i<v.length;i++){ await page.keyboard.type(v[i]); await page.waitForTimeout(45); if(i>=v.length-4) seen.push(await inp().inputValue()); }
  await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(600); const a=await inp().inputValue(); await page.mouse.click(1000,20); await page.waitForTimeout(600); log('typed',JSON.stringify(v),'| last keys',JSON.stringify(seen),'| after Enter',a,'| after leaving',await inp().inputValue());
}
await page.screenshot({path:'/tmp/claude-0/s/904649822862/scratchpad/dates/typing.jpg',type:'jpeg',quality:60}); log('buttons:',await page.evaluate(()=>[...document.querySelectorAll('button,.saveBtn,[class*=saveBtn],[class*=footer] *')].map(e=>e.innerText&&e.innerText.trim()).filter(t=>t&&t.length<24).slice(0,24).join(' | ')));
