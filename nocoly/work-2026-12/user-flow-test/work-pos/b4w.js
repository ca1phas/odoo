const S='e5a59e04-0402-4881-8998-d2624299ad5f', C='7e9b08b3-5e42-4ef2-bc29-d25a3aa9d2f6';
await ems.open('POS Configs',S); 
try{ await ems.fill({'Available Pricelists':''}); }catch(e){ log('clear',e.message.slice(0,200)); }
log('avail', (await ems.state('Available Pricelists')).text);
await ems.save().catch(e=>log('save',e.message.slice(0,200))); log('errors',await ems.formErrors(), await ems.msgs(), (await ems.state('Default Pricelist')).error); await ems.shot('b4-refused');
log(await api.get('POS Configs',S,['Default Pricelist','Available Pricelists']));
await ems.discard().catch(()=>{});
// corner shop: two lists, second as default; not saved
await ems.open('POS Configs',C); await ems.fill({'Default Pricelist':'UAT Happy Hour'}); log('corner errors',await ems.formErrors()); await ems.discard();
