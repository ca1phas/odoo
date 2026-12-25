import json,sys
from fixlib import *
MO=ws_id('Manufacturing Orders'); O={x['key']:x['value'] for x in Sheet('Manufacturing Orders').c('State')['options']}
nm=lambda v: (json.loads(v)[0]['name'] if v and v.startswith('[{') else '')
names=lambda v: [x['name'] for x in json.loads(v)] if v and v.startswith('[{') else []
def all_():
    out=[]
    for p in range(1,9):
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':MO,'viewId':MO,'appId':APP,'searchType':1,'status':1,'pageSize':200,'pageIndex':p,'keyWords':'','filterControls':[],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data'); out+=d
        if len(d)<200: return out
if __name__=='__main__':
    word=sys.argv[1]; sts=sys.argv[2].split(',') if len(sys.argv)>2 else None
    for x in all_():
        st=O.get((json.loads(x.get('6b200bba6833155b66a63a39') or '[""]') or [''])[0]); g=x.get
        l=f"{g('6b200bba6833155b66a63a38')} {st} | {nm(g('6b200bba6833155b66a63a3a'))} | qty {g('6b200bba6833155b66a63a3e')} | {g('6b200bba6833155b66a63a46') or ''} | {x['ctime'][5:16]} | used {len(names(g('6b2e2dc1bb0a1fd6d9c6e88e')))} made {len(names(g('6b2e2dc1bb0a1fd6d9c6e890')))} | comp {nm(g('6b200bba6833155b66a63a4e'))} fin {nm(g('6b200bba6833155b66a63a50'))} by {nm(g('6b29ff3f3c113f17705ed3ff'))} | {x['rowid']}"
        if word.lower() in l.lower() and (not sts or st in sts): print(l)
