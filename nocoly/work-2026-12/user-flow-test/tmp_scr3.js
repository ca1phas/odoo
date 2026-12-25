const id='a7fc3874-18b3-4f09-95a1-8008478e506d', f=['Status','Scrap Location','Quantity']; 
await ems.open('Scrap',id); log('confirm',JSON.stringify(await ems.press('Confirm',{confirm:true}).catch(e=>({err:e.message.slice(0,200)}))).slice(0,200)); 
await new Promise(z=>setTimeout(z,9000)); log('now',JSON.stringify(await api.get('Scrap',id,f))); await ems.reload(); const b=(await ems.buttons()).map(x=>x.name||x); log('buttons',b);
if(b.includes('Validate')){ log('validate',JSON.stringify(await ems.press('Validate',{confirm:true}).catch(e=>({err:e.message.slice(0,200)}))).slice(0,200)); log('wait',await api.wait('Scrap',id,'Status','Done',40).catch(e=>e.message.slice(0,150))); log('end',JSON.stringify(await api.get('Scrap',id,f))); }
