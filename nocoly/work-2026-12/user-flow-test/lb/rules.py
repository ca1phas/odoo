import sys,json
from fixlib import *
ws=ws_id('Reordering Rules')
def page(p):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':200,'pageIndex':p,'keyWords':'','filterControls':[],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); return d if isinstance(d,list) else d.get('data')
R=page(1)
nm=lambda v: (json.loads(v)[0]['name'] if v and v.startswith('[{') else ('' if v in ('[]',None) else v))
g=lambda r,k: r.get(k) or ''
word=sys.argv[1] if len(sys.argv)>1 else ''
n=0
for r in R:
    on=g(r,'6ac32516896787ba36304a8e')=='1'; n+=not on
    line=f"{g(r,'6ac32516896787ba36304a80')} {r['ctime'][5:16]} {'on ' if on else 'off'} {float(g(r,'6ac32516896787ba36304a81') or 0):g}/{float(g(r,'6ac32516896787ba36304a82') or 0):g} over {float(g(r,'6ac32516896787ba36304a86') or 0):g} {'Man' if '8f22214f' in g(r,'6ac32516896787ba36304a83') else 'Auto'} | {nm(g(r,'6ac3276c91143e1169ecc267'))} @ {nm(g(r,'6ac3276c91143e1169ecc265'))} | {nm(g(r,'6ac3276c91143e1169ecc26d'))} | {nm(g(r,'6b221f067b41a95eb723bcf2'))} | PO {nm(g(r,'6b221f067b41a95eb723bcf4'))} TR {nm(g(r,'6ac5ba6e0e590eb436fe66f2'))} MO {nm(g(r,'6b2b5d5a60452c88e556e9d4'))} | {g(r,'6ac5ba6e0e590eb436fe66f4')[:40]} | {'for op' if g(r,'6b2caf0660452c88e559baa4') else ''} | {nm(g(r,'caid')) if False else ('workflow' if 'user-workflow' in g(r,'caid') else 'person')} {r['rowid']}"
    if (word and word.lower() in line.lower()) or (not word and not on): print(line)
print(len(R),'rules,',n,'archived')
