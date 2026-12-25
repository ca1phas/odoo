const N='938d9fd9-a67a-4669-8f46-c19151ceefcf',U='3ae04c02-e6bc-46d9-af6d-7c95f788744d',I='9dfff4d6-9476-4161-b93b-a296993b340f';
await ems.open('Transfer',I,'All Transfers'); log(await ems.buttons()); await ems.press('Allocation',{confirm:true}); await slp(18000); await st(N,U,I);
