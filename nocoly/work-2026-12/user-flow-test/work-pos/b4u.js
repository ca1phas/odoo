const S='e5a59e04-0402-4881-8998-d2624299ad5f', C='7e9b08b3-5e42-4ef2-bc29-d25a3aa9d2f6';
// test shop: default = member list, save
await ems.open('POS Configs',S); await ems.fill({'Default Pricelist':'TEST UAT POS Members'}); log('errors',await ems.formErrors(), await ems.state('Default Pricelist')); await ems.save(); log('saved ->',await api.get('POS Configs',S,['Default Pricelist','Available Pricelists'])); log(await ems.msgs());
await ems.shot('b4-saved');
