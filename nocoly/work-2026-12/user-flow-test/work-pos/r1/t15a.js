const F=['Number','Account','Partner','Display Type','Debit','Credit','Residual Amount','Matching #','Document Type','Status','Journal'];
for (const w of ['POSC/2026/00028','POSC/2026/00022','PUPBK/2026/00009','PUPBK/2026/00004']) { const r=await api.find('Journal Items',w,F); for(const x of r) if(/Receiv|Trade|Debt/i.test(x.Account||'')||/Payment Term/.test(x['Display Type'])) log(J(x)); }
