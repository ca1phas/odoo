const r = await ems.create('Purchase Orders', {'Vendor':'TEST UAT PURCHASE Delta Office Sdn. Bhd.'}, 'Requests for Quotation');
log(r);
log(await ems.buttons());
log(await ems.values(['Status','Deliver To','On-Time Delivery','Expected Arrival','Order Deadline','Currency']));
await ems.shot('r3-new');
