globalThis.show=async(O)=>{log(await api.get('Orders',O,['Number','Salesperson','Creator','Untaxed Amount']));
const l=await api.related('Orders',O,'Order Lines',['Product','Quantity','Unit Price']); log(l); return l;};
const l0=await show('8d953e38-4027-4e19-a550-0b60beb50786');
const g=await api.log('Order Lines',l0[0].rowId||l0[0].rowid||l0[0].id); log(JSON.stringify(g).slice(0,2600));
