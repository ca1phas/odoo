import json,glob,os,collections
def L(d): return {x['name']:x for x in (json.load(open(f)) for f in glob.glob(d+'/*.json'))}
A,B=L('old/rolemodels_before'),L('rolemodels')
print(len(A),len(B))
b=B['Purchase User']; print(list(b)); s=b['sheets'][0]; print({k:(v if not isinstance(v,(list,dict)) else type(v).__name__+str(len(v))) for k,v in s.items()})
c=collections.Counter()
for n in B:
    for k in B[n]:
        if k!='sheets' and A[n].get(k)!=B[n][k]: c['top '+k]+=1; 
    a={x['sheetId']:x for x in A[n]['sheets']}
    for s in B[n]['sheets']:
        o=a.get(s['sheetId'])
        if not o: c['new '+s['sheetName']]+=1; continue
        for k in s:
            if o.get(k)!=s[k]: c[k+' @ '+s['sheetName']]+=1
for x in c.most_common(40): print(x)
