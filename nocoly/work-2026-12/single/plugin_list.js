// read-only: the plug-ins this account can see, and the versions of the Point of Sale one
const path='/root/.npm/_npx/70db1dc30ef69039/node_modules/mdye-cli/src/utils/md.js'; process.env.host='https://www.nocoly.com/wwwapi/'; process.env.token='x';
const {mdPost}=require(path); const ORG='f887b7cc-6832-416c-8e7e-c730aec70a21';
(async()=>{
  for(const [a,d] of [['GetList',{projectId:ORG,pageIndex:1,pageSize:50,type:1,source:0,pluginType:1}],['GetAll',{projectId:ORG,pageIndex:1,pageSize:50,source:0}],['GetPluginListBySourece',{projectId:ORG,source:0,pageIndex:1,pageSize:50}],['GetPluginListBySourece',{projectId:ORG,source:1,pageIndex:1,pageSize:50}]]) { try { const r=await mdPost('Plugin',a,d); const x=r.data.data; const l=Array.isArray(x)?x:(x&&(x.plugins||x.list||x.data))||x; console.log(a,d.source,r.data.state,Array.isArray(l)?l.map(p=>[p.id||p.pluginId,p.name,(p.creator||p.author||{}).fullname,p.createTime,p.state]):JSON.stringify(l).slice(0,300)); } catch(e){ console.log(a,'ERR',String(e.message).slice(0,120)); } }
  const r=await mdPost('Plugin','GetCommitHistory',{id:'6aebdcdfec7a57863c7f6d32',pluginId:'6aebdcdfec7a57863c7f6d32',source:0,pageIndex:1,pageSize:12}); console.log((r.data.data.history||[]).map(h=>[h.id,h.commitTime,h.message]));
})();
