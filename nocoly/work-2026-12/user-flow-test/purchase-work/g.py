"""g.py <text>... : steps in scan.json that mention any text"""
import json,sys,os
R=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/scan.json'))
for w,o in R:
    for i,n,t,a,d in o:
        h=[x for x in sys.argv[1:] if x in d]
        if h or t==0 and n=='ERR': print(w['id'],w['ws'][:20],'›',w['name'][:80],'|',w['owner'][:8],'|',i[-6:],n[:70],t,a,h if len(sys.argv)>2 else '')
