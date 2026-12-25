P.D='TEST UAT PURCHASE Delta Office Sdn. Bhd.';
const r=await ems.create('Purchase Orders',{'Vendor':P.D,'Order Deadline':'2026-12-16 09:00','Order Lines':[]},'Requests for Quotation').catch(e=>String(e).slice(0,200)); log(r);
