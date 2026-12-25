const S='21ecb292-d79c-400d-8def-ce5c9df4d394'; await ems.open('Sessions',S);
log(J(await ems.press('Confirm Opening',{fill:{'Opening Cash Counted':200},confirm:true}))); await sleep(15000);
log(J(await api.get('Sessions',S,['Status','Opening Cash Counted','Opening Cash Expected','Expected Cash in Drawer','Journal Entries'])), J(await api.related('Sessions',S,'Journal Entries',['Number','Status'])));
await ems.reload(); log(J((await ems.buttons()).map(b=>b.name)));
log(J(await ems.press('Close & Reconcile',{confirm:false}).catch(e=>e.message.slice(0,200))));
