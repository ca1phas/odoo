const S='e5a59e04-0402-4881-8998-d2624299ad5f', F=['Default Pricelist','Available Pricelists'];
await ems.open('POS Configs',S); await ems.fill({'Available Pricelists':['TEST UAT POS Members','UAT Happy Hour']}); log((await ems.state('Available Pricelists')).text);
await ems.fill({'Default Pricelist':'UAT Happy Hour'}); await ems.save(); log('two lists, second as default:',await ems.formErrors(), await api.get('POS Configs',S,F));
await ems.reload(); await ems.fill({'Default Pricelist':'','Available Pricelists':['TEST UAT POS Members']}); await ems.save(); log('put back:',await ems.formErrors(), await api.get('POS Configs',S,F));
const J='ee04f3cc-49c8-4884-ab95-78c650abea8c';
log(await ems.edit('Journals',J,{'Loss Account':'Cash Difference Loss'}), await api.get('Journals',J,['Loss Account','Profit Account']));
await ems.reload(); try{ await ems.fill({'Loss Account':'Salaries'}); }catch(e){ log(e.message.slice(0,300)); } log(await ems.value('Loss Account')); await ems.discard();
log(await api.find('Chart of Accounts','5',['Code','Type'],{where:{'Type':'Expenses'}}).then(r=>r.slice(0,3)).catch(e=>e.message.slice(0,200)));
