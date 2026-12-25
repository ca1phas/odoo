const S='d4bb9eec-9cb0-46f7-a89d-08cc84c6a1fc'; const e=await api.related('Sessions',S,'Journal Entries',['Number','Status']); log(J(e)); for(const x of e) if(x.Number!=='Draft') log(await items(x.Number));
const l=(await api.related('POS Orders','70461d98-a667-468d-b6cc-e404af416f1e','POS Order Lines',['Product'])); log(await rlog('POS System',TILL,3).catch(e=>e.message.slice(0,80)));
