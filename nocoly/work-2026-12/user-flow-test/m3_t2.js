await ems.open('Bills of Materials','06606ed9-5169-4029-8367-3e78a6bc16e0'); await sl(5000); const seen=[];
const h=q=>{ if(q.method()==='POST'&&!/report|ingest|collect/i.test(q.url())) seen.push(q.url().split('/').slice(-2).join('/')+' '+(q.postData()||'').slice(0,/GetFilterRows$/.test(q.url())?1500:150)); };ems.page.on('request',h);
const a=await ems.addRow('Components',{Component:Q+'Loop A',Quantity:1}).catch(e=>({err:String(e).slice(0,400)})); log(JSON.stringify(a).slice(0,400)); await sl(2500); ems.page.off('request',h);
log(seen.length); log(seen.filter(x=>/uery/.test(x)).join("\n").slice(0,900)); await ems.shot('m3b2c');
