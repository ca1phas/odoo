P.arch=async(key,btn,view)=>{await ems.open('Reordering Rules',P.ids[key],view);await P.calm();const o=await ems.press(btn,{confirm:true});await L.sleep(8000);return btn+' '+(await P.seeR(key)).slice(0,12)+' active '+(await api.get('Reordering Rules',P.ids[key],['Active'])).Active;};
const act=async k=>(await api.get('Reordering Rules',P.ids[k],['Active'])).Active; await ems.list('Reordering Rules','Reordering Rules'); const st=[await act('r5a'),await act('r2a')]; log('now 154,151:',st);
if(st[0]==='on')log(await P.arch('r5a','Archive','Reordering Rules')); 
if(st[1]==='off')log('restore 151',await P.arch('r2a','Unarchive','Archived'));
log('while REO/00151 is active:',await P.arch('r5a','Unarchive','Archived'));
