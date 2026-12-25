const ls=await api.related('Orders','8c94cc68-1fc3-4b95-a9b1-3e1b705e0243','Order Lines',['Product','Quantity','Quantity Delivered','Quantity Invoiced','Line Invoice Status',"Order's Delivery Status (Service)"]); log(ls);
log(await api.get('Orders','8c94cc68-1fc3-4b95-a9b1-3e1b705e0243',['Delivery Status','Invoice Status','Lines invoiced','Product lines']));
