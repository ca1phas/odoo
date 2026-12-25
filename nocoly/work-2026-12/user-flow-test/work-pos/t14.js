await T.click('Accept the difference and close'); for(let i=0;i<40;i++){ await sleep(1500); if(/Open a session|is closed|not closed|Your notices/i.test(await T.win())) break; } log((await T.win()).slice(0,300));
const id=(await api.find('Sessions','POS/2026/00098',['Session ID']))[0]._rowid; await sleep(15000); log(await api.get('Sessions',id,['Status']));
