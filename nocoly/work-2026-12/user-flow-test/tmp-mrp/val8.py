import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from fixlib import *
from ct import codetest
F='WMSB-B6, WMSD-B1'
f=Flow('6b10cb2537de72479dc8ce27',F,'mrp')
try:
    N='The company\'s own stock, on the road too'
    src=f.d('On hand, every internal location')
    st=Sheet('Stock'); own=st.c('Owner'); 
    new=f.add('On hand, every internal location',FORMULA,N,action='107',ws=ws_id('Stock'))
    def ch(d):
        fl=copy.deepcopy(src['filters']); 
        g=fl[0]['conditions'][0]
        for c in g: c['nodeId']=new; c['nodeName']=N
        cat=g[1]; cat['conditionId']='1'
        v=copy.deepcopy(cat['conditionValues'][0]); v['value']={**v['value'],'key':'c9ff054a-02b0-428f-8409-0c7c7cbc0cb5','value':'Transit'}; cat['conditionValues'].append(v)
        o=copy.deepcopy(g[0]); o.update(filedId=own['controlId'],filedValue='Owner',conditionId='32',conditionValues=[],advancedSetting=own['advancedSetting']); g.append(o)
        d['filters']=fl
        for k in ('reportControlId','reportType','nullZero','appId','appType','execute'): d[k]=src[k]
    f.set(new,ch)
    d=f.d(new); print([(c['filedValue'],c['conditionId'],[ (v.get('controlId') or v['value']) for v in c['conditionValues']]) for c in d['filters'][0]['conditions'][0]],d['reportControlId'],d['reportType'],d.get('nullZero'))
    P='6b10cb507550ca82e6be92e9'
    def code(d):
        c=d['code']
        a="  Math.abs(forecast - num(input.cur_fc)) < 0.0000005;\noutput = {onhand: String(onhand), forecast: String(forecast), write: same ? '' : '1'};"
        assert a in c, c[-300:]
        c=c.replace(a,"  Math.abs(forecast - num(input.cur_fc)) < 0.0000005 && Math.abs(extra - num(input.cur_extra)) < 0.0000005;\noutput = {onhand: String(onhand), forecast: String(forecast), extra: String(extra), write: same ? '' : '1'};")
        a="var same = has(input.cur_onhand)"; assert a in c
        c=c.replace(a,"// what the value of the stock counts more than On Hand: the company's goods in transit locations, less the goods here that belong to somebody else\nvar extra = keeps ? r(num(input.valued) - onhand) : 0;\n"+a)
        d['code']=c
        d['inputDatas'] += [{'name':'valued','value':f'${new}-number_fx_id$','type':None,'nodeId':''},{'name':'cur_extra','value':f'${P}-6b2df52fee32e0febcf4f611$','type':None,'nodeId':''}]
    f.set('Work out the two figures',code)
    r=codetest(f,'Work out the two figures',{'onhand':20,'keeps':1,'cur_onhand':20,'cur_fc':20,'base':1,'in':0,'out':0,'through':0,'picked':0,'valued':35,'cur_extra':0})
    def wr(d):
        x=copy.deepcopy(d['fields'][1]); x.update(fieldId='6b2df52fee32e0febcf4f611',desc='',fieldValueId='extra',fieldValueName='extra',alias='x_valuation__quantity_difference'); d['fields'].append(x)
    f.set('Write the two figures',wr)
    f.diff()
    f.publish([N,'Work out the two figures','Write the two figures'],'the workflow also writes how much more (goods in transit) or less (goods of another owner) the value of stock counts than On Hand')
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
