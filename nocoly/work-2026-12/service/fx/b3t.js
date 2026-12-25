const mk=(n,s,e,u)=>NEWR(n,'RC Toaster',s,e,{'Repeat Every':1,'Repeat Unit':'Days','Until':'Until','End Date':u});
const D=async(id)=>{await ems.open(MR,id,'All Requests');await ems.fill({'State':'Done'});await ems.save();};
for (const [n,s,e] of JOBS) await D(await mk(n,s,e,'2026-12-31'));
await page.waitForTimeout(12000); for (const w of [...new Set(JOBS.map(j=>j[0]))]) log(w+'\n  ',(await ML(w)).join('\n   '));
