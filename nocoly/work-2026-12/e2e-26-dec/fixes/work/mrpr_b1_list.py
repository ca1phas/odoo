import json,sys,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
WF={'Contacts':'6b15111437de72479df655a1','Products':'6b2be887e4b29d3f7dbce76d','Departments':'6b2be903e4b29d3f7dbdb61b','Work Centers':'6b2be908becccd95cfaf171c','Bank Accounts':'6b2be90afde3866cd8acfd16','Job Positions':'6b2be913f628c04aa3c0db89','Pricelists':'6b2be91dffa867db916ee85d','Lots & Serial Numbers':'6b2be921becccd95cfb04bbd','Locations':'6b2be92bfde3866cd8ad44be','Models':'6b2be92ebecccd95cfb0d323','Attributes':'6b2be935becccd95cfb0d9cd','Units & Packagings':'6b2be941ffa867db916f1da4','Equipment':'6b2be949ffa867db916f6379','Attribute Values':'6b2be94ee4b29d3f7dbe712b','Contact Tags':'6b2be956fde3866cd8adb4ac','Leads':'6b2be960becccd95cfb1c60b','POS Categories':'6b2be96cf628c04aa3c1c3be','Product Tags':'6b2be973becccd95cfb2832d','Chart of Accounts':'6b2be987becccd95cfb2d0cb','Taxes':'6b2be994e4b29d3f7dbefd38','Projects':'6b2be99df628c04aa3c1e68f','Bills of Materials':'6b2be9d0f628c04aa3c2d74a',
 'Analytic Accounts':'6b20099837de72479dff5d89','Employees':'6b202d30a7d279fdd1bf5347','Applicants':'6b2037b837de72479d012c53','Vehicles':'6b2039c6a7d279fdd1c029b9'}
if __name__=='__main__':
    def one(k):
        w=Sheet(k); a=[c for c in w.controls if c.get('alias')=='active' or c['controlName']=='Active']; i=wf_info(WF[k]); rl=[]
        for r in w.rules():
            t=json.dumps(r['ruleItems'])
            if a and a[0]['controlId'] in t and not r.get('disabled'): rl.append(r['name'][:60]+' '+str([x['type'] for x in r['ruleItems']]))
        return k,[(c['controlName'],c['controlId'],c['fieldPermission'],'def1' if '"1"' in json.dumps((c.get('advancedSetting') or {}).get('defsource')) .replace('\\','') else 'nodef') for c in a],i['last'],i['by'],i['status'],i['on'],rl,len(w.controls)
    with cf.ThreadPoolExecutor(5) as ex:
        for r in ex.map(one,WF): print(r[0],'|',r[1],'|',r[2],(r[3] or '')[:14],'| st',r[4],r[5],'| rules',r[6],'| fields',r[7])
