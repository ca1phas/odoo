# read-only: what the worksheets behind the plug-in's create windows carry (defaults, picker filters, required, permissions, rules)
import sys, os, json
U='/tmp/claude-0/s/904649822862/scratchpad/uat'; sys.path.insert(0,U); os.chdir(U)
from hap_cli.core.session import Session
s=Session.load('nocoly')
WS={'Terminals':'6ae057d18b55cec05722b722','POS Configs':'6ad9aab28b55cec05721f228','Payment Methods':'6ad9aa9f021d1ae0606ccf5b','Presets':'6adaee45cf181d9d8633c39c','Coins & Bills':'6adaee298b55cec057221cf9','POS Notes':'6adaee36cf693fce891ad85d','Printers':'6adaee54fe0c0b51fb8e5479','Contacts':'6aa8a3b34a22ad87b728c4fe','Products':'6aa8ea0c4a22ad87b728cf0b','Variants':'6aa90c161204328eb1af1b82','Product categories':'6aaa60e17d58b0f44930f052','POS categories':'6adaee1d021d1ae0606cf5d1','Combos':'6adaf89a8b55cec057221db5','Combo items':'6adaf8aa021d1ae0606cf66c','Pricelists':'6abd1f7791143e1169ec64d0','Price rules':'6abd1f790e590eb436fdd8af'}
out='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/ws'; os.makedirs(out,exist_ok=True)
for n,i in WS.items():
    r=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':i,'getTemplate':True,'getViews':True,'getRules':True,'getSwitchPermit':True}); d=r.get('data',r)
    json.dump(d,open(f'{out}/{n}.json','w'),ensure_ascii=False)
    cs=(d.get('template') or {}).get('controls') or []
    print(n,len(cs),'rules',len(d.get('rules') or []),'keys',[k for k in d if k not in('template','views')][:60] if n=='Terminals' else '')
