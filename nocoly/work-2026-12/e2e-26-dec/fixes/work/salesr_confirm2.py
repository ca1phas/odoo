"""E2E-NEW-B13, second look: the Payment Reference follows a new number: the number before is noted by the check, because a later step reads the record as it stands then.   [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
W='6aed2a4a25c83a31540eb6aa'; CHK='6b152fc2a7d279fdd1a1a318'; CN='What the customer writes on his payment'
f=Flow(W,'E2E-NEW-B13','salesr'); src=f.code(CHK); a='norate: norate, keeps: keeps};'; assert src.count(a)==1
f.set(CHK,lambda d:d.update(code=src.replace(a,'norate: norate, keeps: keeps, before: str(input.name)};')))
f.results(CHK,{'mode':'confirm','type':'Customer Invoice','state':'Draft','name':'SJ/2026/00003','partner':'p1','total':'54','lines':'50','acc':'2026-12-27','inv':'2026-12-27','today':'2026-12-27 13:00:00','products':'1','noacc':'0','items':'0','itemsnoacc':'0','debit':'0','credit':'0','jtype':'Sales','hastax':'1','cur':'MYR','cactive':'1'})
def ch(d):
    x=next(i for i in d['inputDatas'] if i['name']=='old'); print('  old was',x['value']); x['value']=f'${CHK}-before$'
f.set(CN,ch); print(list(f.diff(quiet=True)))
if 'pub' in sys.argv: f.publish(['Check the document and its date',CN],'The Payment Reference that was the old number follows when the document takes a number of another year')
else: f.drop()
