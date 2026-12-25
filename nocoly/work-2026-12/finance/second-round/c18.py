from rep import *
from rep import P
import sys
s=S(); it,rl,ch=get('Journal Items','Report Lines','Chart of Accounts'); A={x['_id']:x for x in ch}
posted=[x for x in it if x['Status']=='Posted']
def bal(rows,by):
    o=collections.defaultdict(lambda:[0,0]); 
    for x in rows: k=by(x); o[k][0]+=f(x['Debit']); o[k][1]+=f(x['Credit'])
    return o
def show(k,cols,n=60):
    for x in sorted(lines([s[k]]),key=lambda x:f(x['Sequence']))[:n]: print(x['Name'][:45],'|',' | '.join(str(x[c]) for c in cols),'|',x['Level'],x['Kind'])
