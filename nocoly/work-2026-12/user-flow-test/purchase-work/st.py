"""st.py <wf> [step tail]... : names and codes of a workflow from scan.json"""
import json,sys,os
R=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/scan.json'))
for w,o in R:
    if w['id']!=sys.argv[1]: continue
    print(w['ws'],w['name'],w['owner'],w['modified'])
    for i,n,t,a,d in o:
        if len(sys.argv)==2: print(i[-6:],t,a,n)
        elif i[-6:] in sys.argv[2:]:
            D=json.loads(d); print('---',i,n,t,D.get('actionId'),'sel',D.get('selectNodeId'))
            if D.get('code'):
                import base64
                try: c=base64.b64decode(D['code']).decode()
                except Exception: c=D['code']
                print(c); print('IN',json.dumps([(x.get('name'),x.get('value')) for x in D.get('inputDatas') or []],ensure_ascii=False))
            for k in ('operateCondition','assignFieldIds','conditions','filters','fields','sorts','numberOfRecords'): 
                if D.get(k): print(k, json.dumps(D[k],ensure_ascii=False)[:1800])
