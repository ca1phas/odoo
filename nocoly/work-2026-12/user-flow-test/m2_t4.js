const r = await order('Dining Table', 1, SRC); log(short(r)); const id=r.id;
await until(async()=> (await api.related('Manufacturing Orders', id, 'Components', ['Product'])).length, x=>x>=4, 40);
await ems.open('Manufacturing Orders', id); await ems.press('Confirm',{confirm:true});
await until(async()=> (await api.related('Manufacturing Orders', id, 'By-Products', ['By-product'])), x=>x.length>=1, 45); await settle(id,/Confirmed, Ready/,30);
