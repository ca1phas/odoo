await ems.open('POS Orders','d84dd9d8-c2fb-4385-aaad-c41709addc0d'); log(await ems.values(['POS Preset','Preset Time','Invoice Status'])); log(await ems.state('Preset Time')); await ems.shot('b9_order');
const s=await api.find('POS Orders','POS/2026/12/00463',['Order Reference','Preset Time']); await ems.open('POS Orders',s[0]._rowid); log('plain order shows time:',await ems.visible('Preset Time'));
await ems.open('POS Presets','18800481-5984-4062-a979-40f630790f3e'); await ems.fill({'Slots per Interval':5}); log((await ems.save()).ok);
await ems.open('POS Presets',(await exact('POS Presets','Preset Label','TEST UAT POS Delivery'))._rowid); log('untimed preset shows',await ems.visible('Slots per Interval'),await ems.visible('Work from'));
