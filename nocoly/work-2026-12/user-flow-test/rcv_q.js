const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const T='Activities To Create', PL='1fd477e6-b883-4030-8bc0-e39b42a5189a';
const rd=async()=>(await api.related('Activity Plans',PL,T,['Summary','Assignment','Assigned To','Interval','Unit','Trigger','Note'])).map(x=>[x._rowid,x.Assignment,x['Assigned To'],x.Interval,x.Unit,x.Trigger,x.Note].join('|'));
log((await rd()).join('\n'));
await ems.open('Activity Plans',PL);
log('cell',await H.cell(T,0,'Assignment','Default User'));
const w=async()=>log(J((await ems.rows(T)).map(x=>[x['Activity Type'],x.Assignment,x['Assigned To'],x.Interval])));
await w(); log('save1',J(await ems.save())); await ems.shot('rcv-pe1');
log('to manager', await H.cell(T,0,'Assignment','Manager')); log('save2',J(await ems.save()));
await page.waitForTimeout(1500); log((await rd()).join('\n'));
