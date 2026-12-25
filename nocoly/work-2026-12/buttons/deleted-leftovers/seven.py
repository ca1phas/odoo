"""The seven leftover buttons: what they are now and everything in the app that names them.  Read only."""
import sys,json,re,glob,os,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
SEVEN={'6ab0cbf4bd43f55762c78575':('Leads','Quotation'),'6ab3475bbd43f55762240a11':('Leads','Won (second)'),'6ac5be1d5e337edf2bf1f756':('Reordering Rules','Order (first)'),'6b20d6d96833155b66a66d18':('Bank Transactions','Validate one'),'6b1fa9917b41a95eb722a70c':('Purchase Orders','Create Bill (old)'),'6b2ac95760452c88e555b6c7':('Manufacturing Orders','Print Labels (old)'),'6b2b5a6cbb0a1fd6d9c352b8':('Vehicles','Email the Drivers (old)')}
if __name__=='__main__':
    for i,(w,n) in SEVEN.items():
        S_=Sheet(w,'LOOK','dates'); b=[x for x in S_.buttons() if x['btnId']==i]; same=[(x['name'],x['btnId'],x.get('isAllView'),len(x.get('displayViews') or [])) for x in S_.buttons() if x['btnId']!=i and x['name'].lower().split()[0]==n.lower().split()[0]]
        if not b: print(w,n,'IS NOT THERE'); continue
        b=b[0]; print('==',w,'›',b['name'],i); print('   ',{k:v for k,v in b.items() if k in('isAllView','displayViews','clickType','workflowType','workflowId','writeObject','writeType','showType','disabled','status','creator','lastModifiedBy') and v not in(None,'',[])},'advanced',{k:v for k,v in (b.get('advancedSetting') or {}).items() if k in('detailviews','listviews','tooltip') and v}); print('    same first word:',same)
        hit=[(v['name'],[k for k,z in (v.get('advancedSetting') or {}).items() if i in str(z)]+(['view itself'] if i in json.dumps({k:z for k,z in v.items() if k!='advancedSetting'}) else [])) for v in S_.views() if i in json.dumps(v)]; print('    views that name it:',hit or 'none')
        try: p=s.workflow_call('process/getTriggerProcessList',{'triggerId':i},method='GET')
        except Exception as e: p=str(e)[:100]
        print('    workflow list:',str(p)[:300])
