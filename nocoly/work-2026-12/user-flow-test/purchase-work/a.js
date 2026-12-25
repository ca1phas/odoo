await ems.list('Orders','');
const o=await api.find('Orders','S00800',['Status','Manufacturing Orders']);log(o);
for(const k of ['WH/MO/00201','WH/MO/00203','WH/MO/00161']) log(await api.find('Manufacturing Orders',k,['Reference','Source','Sales Order','Product','State','Reordering Rule','Backorder of']));
log(await api.find('Transfers','S00800',['Reference','Sales Order','Status']));
const m=await api.find('Stock Moves','S00800',['Transfer','Sales Order Line','Product','Status','Assigned From Receipt','Source Document','Production Order for components']);log(m);
