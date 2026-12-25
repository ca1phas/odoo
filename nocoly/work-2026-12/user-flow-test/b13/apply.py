import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib
I='6b292f8bf628c04aa3162fb0'; TX='6aad1034805aef703286ac2f'; LINE='6b292f8bf628c04aa3162fc8'
f=Flow(I,'FIN-B13','finance')
try:
    src=json.load(open('tmp_lt.json'))
    m=f.add('The document',MANY,"The line's taxes",None,action='401',ws=TX)
    f.set(m,{'appId':TX,'appType':1,'actionId':'401','selectNodeId':LINE,'fields':[{'fieldId':'6aad1419bd43f55762c758ab','type':0}],'filters':[],'sorts':src['sorts'],'execute':True})
    T=lambda k:f'${m}-{k}$'; L=lambda k:f'${LINE}-{k}$'
    new={'tot':L('6aad1437bd43f55762c758b0'),'off':L('6b2df2a7ee32e0febcf4f546'),'tcomp':T('6aad104e7d58b0f4493141fb'),'tamt':T('6aad104e7d58b0f4493141fc'),'tseq':T('6aad104e7d58b0f4493141fe'),
         'taff':T('6aad104e7d58b0f449314206'),'taby':T('6aad104e7d58b0f449314207'),'tacc':T('6b1519646833155b66a41399'),'tracc':T('6b1519646833155b66a4139a')}
    def ch(d):
        d['code']=open('b13/share.js').read()
        d['inputDatas']=d['inputDatas']+[{'name':k,'value':v} for k,v in new.items()]
    f.set('Its share',ch)
    f.results('Its share',{'type':'Vendor Bill','sub':'1000','tot':'1100','pct':'60','rate':'1','tcomp':'["Percentage"]','tamt':'["10"]','tseq':'["1"]','taff':'["0"]','taby':'["1"]','tacc':'[""]','tracc':'[""]'})
    f.diff(); f.show()
    d=f.d(m); print({k:d.get(k) for k in('selectNodeId','actionId','appId','execute')},[x.get('fieldId') for x in d.get('fields') or []])
    if '--go' in sys.argv: f.publish(["The line's taxes",'Its share','The analytic line'],'The share of a line now includes the tax that is booked on the account of the line')
    else: f.drop()
except BaseException as e:
    print('ERR',repr(e)[:800]); f.drop(); raise
