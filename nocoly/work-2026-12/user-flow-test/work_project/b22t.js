const j=o=>JSON.stringify(o); const id='a9a17861-2e23-4f98-aedb-3a27d67018de';
const tl=async()=>{const r=await api.find('Task Stage Changes','TEST UAT SERVICE R2',['Task','Stage','Project is a template (Service)'],{pageSize:40}); return j(r.map(x=>[String(x.Task).slice(20),x.Stage,x['Project is a template (Service)']]));};
log(await tl()); log(j(await ems.edit('Projects',id,{'Is Template':TO}))); await sleep(5000); log(TO,await tl(), j(await api.get('Projects',id,['Is Template'])));
