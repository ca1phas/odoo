const r=await api.find('Invoices',{Number:'TFM/2026/00006'},['Number','Status','Accounting Date','Invoice/Bill Date','Auto-post','Reversal Of','Total']).catch(e=>String(e).slice(0,300)); log(r);
