const S='e5a59e04-0402-4881-8998-d2624299ad5f', F=['Default Pricelist','Available Pricelists'];
await ems.open('POS Configs',S); 
for (const n of ['TEST UAT POS Members','UAT Happy Hour']) { await ems.fill({'Default Pricelist':n}); await ems.save(); log('two lists, default',n,await ems.formErrors(), await api.get('POS Configs',S,F)); await ems.reload(); }
await ems.fill({'Default Pricelist':''}); await ems.save(); await ems.reload();
await ems.fill({'Available Pricelists':''}); log('cleared',(await ems.state('Available Pricelists')).text); await ems.fill({'Available Pricelists':'TEST UAT POS Members'}); await ems.save();
log('put back:',await ems.formErrors(), await api.get('POS Configs',S,F));
