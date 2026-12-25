const id='818d6c98-fb55-4a76-9b8c-d5781bcb7f3a';
const t0=Date.now();let o;do{o=await api.get('Orders',id,['Status','Manufacturing Orders']);if(o['Manufacturing Orders'])break;await new Promise(r=>setTimeout(r,4000));}while(Date.now()-t0<75000);log(o,(Date.now()-t0)/1000);
log(await api.related('Orders',id,'Manufacturing Orders',['Reference','State','Quantity To Produce','Source','Sales Order','Reordering Rule']));
