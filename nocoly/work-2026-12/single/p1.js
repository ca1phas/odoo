const v0=await pj(S.tpl,['Name','Is Template','Start Date','Expiration Date','Allocated Time','Use Milestones','Task Dependencies','Analytic Account','Stage','Status','Project Manager','Tasks Stages']);
log(js(v0)); const o={};
for (const v of ['Templates','Projects','Projects by Stage','All']) { const x = await look('Projects', v, 'Fit-out template'); o[v]=(typeof x==='string'?x:js(x)).includes('Fit-out template'); }
log(js(o)); 
await ems.open('Projects',S.tpl); log(js(await ems.buttons()));
const good=o.Templates&&!o.Projects&&!o['Projects by Stage']&&!v0['Analytic Account'];
await st('PRJ-11',1,'New template project with dates, 30 hours, milestones and dependencies','Saved; in Templates only; no analytic account',js(o)+' account: '+(v0['Analytic Account']||'none'),good?'pass':'fail','project '+S.tpl);
