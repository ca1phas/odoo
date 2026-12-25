const B='7ba6e1f9-6a47-4132-8e50-19ff66f6ab47';
await ems.open('Batch Transfers',B); await ems.press('Allocation',{confirm:true}); await slp(20000); await ems.reload(); log(JSON.stringify(await ems.rows('Allocation').catch(e=>String(e).slice(0,150)))); await ems.shot('b4-list');
log(JSON.stringify(await ems.press('Assign All',{confirm:true})).slice(0,200)); await slp(22000); await st('97f4370f-63f6-4cd2-8eac-d67f553954d1');
