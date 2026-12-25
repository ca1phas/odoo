const r = await order('Dining Table', 1, 'MRP2 FIX byproduct three'); log(short(r)); const id=r.id;
await until(async()=> (await api.related('Manufacturing Orders', id, 'Components', ['Product'])).length, x=>x>=4, 40);
await ems.open('Manufacturing Orders', id); await ems.press('Confirm',{confirm:true});
await until(async()=> (await api.related('Manufacturing Orders', id, 'By-Products', ['By-product'])), x=>x.length>=1, 45); await sl(3000);
