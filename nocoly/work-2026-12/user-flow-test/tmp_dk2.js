await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6b2dfc3abb0a1fd6d9c6c27b/6b2dfcac4c38d63d3e83cdae',{waitUntil:'domcontentloaded'});
let f=null; for(let i=0;i<45&&!f;i++){ await page.waitForTimeout(1000); for(const x of page.frames()) if(x!==page.mainFrame()&&await x.evaluate(()=>/Pipeline/.test(document.body&&document.body.innerText||'')).catch(()=>false)) f=x; }
const T=async()=> (await f.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ').slice(0,260);
await f.getByText('Sales',{exact:true}).first().click(); await page.waitForTimeout(700); await f.getByText('Customers',{exact:true}).first().click(); await page.waitForTimeout(9000); log('customers',await T());
const c=f.getByText('TEST UAT SALES Buyer',{exact:true}).first(); await c.click({timeout:15000}).catch(e=>log('no customer',e.message.slice(0,120))); await page.waitForTimeout(8000); log('form',await T());
const o=f.getByText(/^Opportunit/).first(); await o.click({timeout:8000}).catch(e=>log('no button',e.message.slice(0,120))); await page.waitForTimeout(7000); const t=await T(); log('after Opportunities:',/Something went wrong/.test(t)?'CRASH':'ok',t);
