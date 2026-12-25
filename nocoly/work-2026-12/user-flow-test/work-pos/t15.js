const f=['Number','Reference','Journal','Status','Total']; const r=(await api.find('Invoices','POS/2026/00098',['Number','Reference','Journal','Status'].filter(x=>(L.wsMeta('Invoices').controls).some(c=>c.controlName===x)))); log(r.map(x=>J(x)));
for(const x of r) if(x.Number) log(x.Number, await items(x.Number));
