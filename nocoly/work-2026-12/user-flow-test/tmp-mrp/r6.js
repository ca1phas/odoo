const N='938d9fd9-a67a-4669-8f46-c19151ceefcf',U='3ae04c02-e6bc-46d9-af6d-7c95f788744d',I='9dfff4d6-9476-4161-b93b-a296993b340f';
await ems.open('Transfer',I,'All Transfers'); await ems.press('Assign All',{confirm:true}); await slp(15000); await st(N,U);
await ems.reload(); await ems.press('Validate',{confirm:true}); await api.wait('Transfer',I,'Status','Done',40); await api.wait('Transfer',U,'Status','Ready',30); await st(N,U,I); await ems.open('Transfer',U,'All Transfers'); await ems.shot('b3-urgent-ready');
