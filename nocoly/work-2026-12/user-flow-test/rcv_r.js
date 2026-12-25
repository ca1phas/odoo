const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const T='Activities To Create', PL='1fd477e6-b883-4030-8bc0-e39b42a5189a';
const rd=async()=>(await api.related('Activity Plans',PL,T,['Summary','Assignment','Assigned To','Interval','Unit','Trigger','Note'])).map(x=>[x._rowid,x.Assignment,x['Assigned To'],x.Interval,x.Unit,x.Trigger,x.Note].join('|'));
await ems.open('Activity Plans',PL);
log(await H.cell(T,0,'Assignment','Default User'), await H.cell(T,2,'Assignment','Default User')); log('save no person',J(await ems.save())); await ems.shot('rcv-pe1');
log('person',await H.cell(T,2,'Assigned To')); log('save',J(await ems.save())); await page.waitForTimeout(1500);
const st=(await api.related('Activity Plans',PL,T,['Interval']));
await ems.edit('Activity Plan Steps','6a994686-6e43-4a4b-984e-ab2e5a38a14a',{'Note':'Ask for a referral'}).then(r=>log('note1',J(r,200))).catch(e=>log('note1',String(e).slice(0,200)));
await ems.edit('Activity Plan Steps','6a68233a-89e8-4995-9865-86fbe253bbcc',{'Note':'Prepare first'}).then(r=>log('note2',J(r,200))).catch(e=>log('note2',String(e).slice(0,200)));
log((await rd()).join('\n'));
