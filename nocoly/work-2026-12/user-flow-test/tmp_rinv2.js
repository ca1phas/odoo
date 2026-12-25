const id='a48ba35a-8862-4753-bb82-98c156b293e4'; const rel=ems.wsMeta?null:null;
const r=await api.related('Invoices',id,'Reconciliations').catch(e=>({err:e.message.slice(0,300)})); log(JSON.stringify(r).slice(0,900));
const it=await api.related('Invoices',id,'Items').catch(e=>({err:e.message.slice(0,300)})); log(JSON.stringify(it).slice(0,900));
