// last point per stage of Burndown and Tasks by stage, as the page Task Analysis receives them
const got={},urls=[]; const h=async r=>{ if(/eport/i.test(r.url())) urls.push(r.url().split("?")[0].slice(-60)); if(!/reportData\/|getReport/i.test(r.url())) return; try{ const q=JSON.parse(r.request().postData()||'{}'); const b=await r.json(); const d=b.data||b; got[q.reportId]=d; }catch(e){} };
page.on('response',h);
await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'); await sleep(1500);
await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/_/6b2b7e5612653931378f7077').catch(()=>{}); await sleep(15000);
log(page.url()); for(let i=0;i<12;i++){ await page.mouse.move(800,600); await page.mouse.wheel(0,700); await sleep(1200); }
page.off('response',h);
log(Object.keys(got).join(' '));
for (const [id,n] of [['6b2b7e5f1e8c1bff625dac64','Burndown'],['6b2b7e5b54f0997e19fcf6c1','Tasks by stage'],['6b2b7e6f1e8c1bff625dad3b','Days in each stage']]) { const d=got[id]; if(!d){log(n,'not read');continue;} log(n, d.map? JSON.stringify(d.map).length>9000? (d.map.map(l=>[l.key, l.value&&l.value.length&&(l.value[l.value.length-1].v??l.value[l.value.length-1])])).map(x=>JSON.stringify(x)).join(' ') : JSON.stringify(d.map).slice(0,1500) : JSON.stringify(d).slice(0,500)); }
log([...new Set(urls)].join(" "));
