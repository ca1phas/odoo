await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'); await sleep(1500);
await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/_/6b2b7e5612653931378f7077'); await sleep(8000);
const t=await page.evaluate(()=>[...document.querySelectorAll('.chartWrapper,.statisticsCard,.widgetContent')].map(e=>e.innerText.replace(/\s+/g,' ').slice(0,200)).filter(x=>x));
log(JSON.stringify([...new Set(t)]).slice(0,900)); await ems.shot(TAG+'-top');
await page.mouse.move(800,600); for(let i=0;i<3;i++){await page.mouse.wheel(0,700); await sleep(1500);} await ems.shot(TAG+'-low'); 
