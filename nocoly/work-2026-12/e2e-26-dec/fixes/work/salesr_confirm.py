"""E2E-FIN-B9 (payment reference by the journal's Communication Type and Standard) and E2E-NEW-B13 (a posted invoice moved into another year takes a number of that year) in 'Confirm one document'.   [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
W='6aed2a4a25c83a31540eb6aa'; ST='6aed2a4a25c83a31540eb6ac'; NUM='6aa9f847e54d2a34fa4dfeed'; PR='6aa920d74a73a3142152e695'; CHK='6b152fc2a7d279fdd1a1a318'; H=f'{UAT}/fixes/work/'
f=Flow(W,'E2E-NEW-B13','salesr'); assert f.code(CHK).strip()==open(f'{UAT}/tmp/salesr/check.js').read().strip(), 'the check was changed in between'
new=open(H+'salesr_check_new.js').read(); f.set(CHK,lambda d:d.update(code=new))
f.results(CHK,{'mode':'confirm','type':'Customer Invoice','state':'Draft','name':'SJ/2026/00003','partner':'p1','total':'54','lines':'50','acc':'2026-12-27','inv':'2026-12-27','today':'2026-12-27 13:00:00','products':'1','noacc':'0','items':'0','itemsnoacc':'0','debit':'0','credit':'0','jtype':'Sales','hastax':'1','cur':'MYR','cactive':'1'})
old=f'${ST}-{NUM}$'
for n in ('Which numbers it takes','The next number'):
    def ch(d):
        k=d['formulaValue'].count(old); print('  ',n,k,'places'); assert k; d['formulaValue']=d['formulaValue'].replace(old,f'${CHK}-keeps$')
    f.set(n,ch)
G='6aed2a5c25c83a31540ebc5f'; J='6aed2a5325c83a31540eba5d'; C='6b152fa59f49f7a967aaf558'; CN='What the customer writes on his payment'
c1=code(f,G,CN,{'number':'$6aed2a5925c83a31540ebba1-string_fx_id$','old':old,'now':f'${ST}-{PR}$','type':f'${J}-6aa8f6c81204328eb1af1679$','standard':f'${J}-6aa8f6c81204328eb1af167a$','prefix':f'${J}-6aa8f6c81204328eb1af1677$','customer':f'${C}-6aa8a452f363582dd37a50ee$'},open(H+'salesr_payref.js').read(),{'number':'SJ/2026/00001','standard':'European (RF83INV202400001)','prefix':'SJ'})
def cd(d):
    g=d['conditions'][0]; assert len(d['conditions'])==1 and g[1]['filedId']==PR and g[1]['conditionId']=='8'; g[1]=cond(c1,CN,14,'102','ref','ref',2,'7',at=12)
f.set('6aed2a5f9ba1780c72471861',cd)
def wr(d):
    q=next(x for x in d['fields'] if x['fieldId']==PR); q['fieldValue']=f'${c1}-ref$'
f.set('6aed2a629ba1780c72471888',wr)
rows=[r for r in f.rows]; i=[k for k,r in enumerate(rows) if r['id']==c1][0]; [print('   ','  '*r['depth']+r['name']) for r in rows[i-5:i+5]]
ok,t=f.check(); print('valid',ok,t[:400] if not ok else ''); print({k:v[:3] for k,v in f.diff(quiet=True).items()} if 'show' in sys.argv else list(f.diff(quiet=True)))
if 'pub' in sys.argv: f.publish(['Check the document and its date','Which numbers it takes','The next number',CN,'Copy the Number to the Payment Reference','Yes'],"The Payment Reference follows the journal's Communication Type and Standard; a document that was posted, reset to draft and moved into another year takes a number of that year instead of being refused")
else: f.drop()
