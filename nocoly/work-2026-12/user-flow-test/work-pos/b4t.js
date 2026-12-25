async function offers(f){ try{ await ems.fill({[f]:'zzz-none'}); return 'took'; }catch(e){ return e.message.slice(0,260);} }
await ems.open('POS Configs','e5a59e04-0402-4881-8998-d2624299ad5f','All').catch(async()=>ems.open('POS Configs','e5a59e04-0402-4881-8998-d2624299ad5f'));
for (const n of ['UAT Singapore Prices','UAT Happy Hour','TEST UAT POS Members']) { try{ await ems.fill({'Default Pricelist':n}); log(n,'->',await ems.value('Default Pricelist')); }catch(e){ log(n,'->',e.message.slice(0,220)); } }
await ems.discard();
await ems.open('POS Configs','7e9b08b3-5e42-4ef2-bc29-d25a3aa9d2f6');
for (const n of ['TEST UAT POS Members','UAT Happy Hour']) { try{ await ems.fill({'Default Pricelist':n}); log('Corner',n,'->',await ems.value('Default Pricelist')); }catch(e){ log('Corner',n,'->',e.message.slice(0,220)); } }
await ems.discard();
await ems.open('POS Configs','a5c3e7fb-3cd6-4567-9b41-763f130352be');
try{ await ems.fill({'Default Pricelist':'TEST UAT POS Members'}); log('Kiosk took',await ems.value('Default Pricelist')); }catch(e){ log('Kiosk',e.message.slice(0,220)); }
await ems.discard();
