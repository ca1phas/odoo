// read-only look at the plug-in's versions, through the tool's own signed-in call
const path='/root/.npm/_npx/70db1dc30ef69039/node_modules/mdye-cli/src/utils/md.js'; process.env.host='https://www.nocoly.com/wwwapi/'; process.env.token='x';
const {mdPost}=require(path); const id=process.argv[2]||'6aebdcdfec7a57863c7f6d32';
(async()=>{ for (const [a,d] of [['GetDetail',{id,source:0}],['GetCommitHistory',{id,pluginId:id,source:0,pageIndex:1,pageSize:6}],['GetReleaseHistory',{id,pluginId:id,source:0,pageIndex:1,pageSize:6}]]) { try { const r=await mdPost('Plugin',a,d); console.log(a,r.data.state,JSON.stringify(r.data.data??r.data.exception).replace(/https?:[^"]+/g,'url').slice(0,1500)); } catch(e) { console.log(a,'ERR',String(e.message).slice(0,160)); } } })();
