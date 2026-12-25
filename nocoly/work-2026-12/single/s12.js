const M=process.mainModule.require(_p); const B=W.keep.B;
say(await W.edit('Batch Transfers',B,{'Description':'TEST UAT WMS B changed after Done'}).catch(e=>'ERR '+e.message.slice(0,300))); await L.sleep(2500); await ems.shot('doneedit'); say(JSON.stringify(await api.get('Batch Transfers',B,['Description','Responsible','Status'])));
await ems.discard().catch(()=>{});
