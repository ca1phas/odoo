import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/m2m_totals.py').read().split("for (ws,cid),c in sorted")[0].replace("NAMES=","NAMES_=",1))
ID={n:k for k,n in W.items()}; MO,UB=ID['Manufacturing Orders'],ID['Unbuild Orders']
def find(ws,ref):
    q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':1,'pageSize':5,'searchType':1,'status':1,'getType':7,'sortControls':[],'filterControls':[],'keyWords':ref}); d=q.get('data',q); d=d.get('data') if isinstance(d,dict) else d; return d[0]['rowid']
for ws,ref,f in((MO,'WH/MO/00297','6b2e2dc1bb0a1fd6d9c6e88e'),(MO,'WH/MO/00301','6b2e2dc1bb0a1fd6d9c6e890'),(MO,'WH/MO/00302','6b2e2dc1bb0a1fd6d9c6e88e'),(UB,'UB/00051','6b2e9400ee32e0febcf54ab3')):
    a,l=get((ws,find(ws,ref),f)); print(ref,F[(ws,f)]['controlName'],len(l),'different',len(set(l)))
