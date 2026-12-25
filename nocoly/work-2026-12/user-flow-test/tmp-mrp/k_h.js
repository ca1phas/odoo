const pl=async i=>(await api.related('Manufacturing Orders',i,'Work Orders',['Work Order','Status','Planned Start','Planned End'])).map(w=>`${sh(w['Work Order'])} ${w.Status} ${w['Planned Start']}→${w['Planned End']}`).join('; ');
const cnt=async i=>JSON.stringify(await api.get('Manufacturing Orders',i,['State','# Work Orders to Plan (Service)','# Planned Work Orders (Service)']));
const bt=async i=>{ await ems.open('Manufacturing Orders',i); await sl(1500); return (await ems.buttons()).map(b=>b.name).join(','); };
