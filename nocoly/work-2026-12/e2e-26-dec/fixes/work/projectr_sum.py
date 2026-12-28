from projectr_lib import *
import collections
A='6b2fdb4bee32e0febcf58e9e'; one=lambda v:(rel(v) or [(None,None)])[0][0]; num=lambda v: float(v) if v not in (None,'') else 0.0
O={o['rowid']:o for o in rows('Orders')}; L=rows('Order Lines'); sale='df9b6145-8288-489c-b823-e572fd22a5cb'
G='6b2b40e03c113f177060736a'
isS=lambda l: sale in str(O.get(one(l.get('6ab0c740e43d174ab37535b1')),{}).get('6ab0a847e54d2a34fa4e7b96'))
say('all lines',round(sum(num(l.get(A)) for l in L),2)); say('lines of sale orders',round(sum(num(l.get(A)) for l in L if isS(l)),2))
say('no generated project, any order',round(sum(num(l.get(A)) for l in L if not one(l.get(G))),2)); say('no generated project, sale',round(sum(num(l.get(A)) for l in L if not one(l.get(G)) and isS(l)),2))
S=sorted((o for o in O.values() if sale in str(o.get('6ab0a847e54d2a34fa4e7b96'))),key=lambda o:o.get('ctime') or ''); first={o['rowid'] for o in S[:100]}
say('first 100 sale orders by date',round(sum(num(l.get(A)) for l in L if one(l.get('6ab0c740e43d174ab37535b1')) in first),2), len(S))
