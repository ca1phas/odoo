const C='f94cf088-c797-44c1-8a55-90aed4f8f362', A='b07968be-e5d4-4bb4-961e-e0c7e4052638'; const e1=s=>JSON.stringify(s).slice(0,330);
await ems.open('Bills of Materials',A); await sl(4000);
log('A takes C, live bill', e1(await ems.addRow('Components',{Component:Q+'Loop C',Quantity:1}).catch(e=>({err:String(e).slice(0,250)}))));
await ems.page.keyboard.press('Escape'); await sl(800);
log('archive C', e1(await ems.edit('Bills of Materials',C,{Active:'off'}))); await sl(8000);
await ems.open('Bills of Materials',A); await sl(4000);
const x=await ems.addRow('Components',{Component:Q+'Loop C',Quantity:1}).catch(e=>({err:String(e).slice(0,250)})); log('A takes C, archived bill', e1(x));
