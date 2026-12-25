for (const [id,must] of LIST) {
  const a=await api.get('Reordering Rules',id,['Name','Product','Trigger','Active']); if(!String(a.Product).includes('TEST UAT WMS')) { log('NOT OURS, skipped',a); continue; }
  if(a.Trigger==='Manual'){log(a.Name,'already Manual');continue;}
  const r=await ems.edit('Reordering Rules',id,{'Trigger':'Manual'}).catch(e=>({err:e.message.slice(0,200)})); const b=await api.get('Reordering Rules',id,['Trigger']); log(a.Name,a.Product,a.Trigger,'->',b.Trigger,'|',JSON.stringify({ok:r.ok,err:r.err,errors:r.errors,m:r.messages}).slice(0,160));
}
