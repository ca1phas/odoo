import sys; sys.path.insert(0,'.')
from fixlib import *
X=json.load(open('work-pos/b15/state.json')); p,q=X['p'],X['q']; f=Flow(X['U'],'POS-B15','pos')
try:
    f.set(p,lambda d:d.update(code=open('work-pos/b15/plan.js').read())); f.results(p)
    def ch(d):
        d['code']=open('work-pos/b15/number.js').read(); d['inputDatas']=[i for i in d['inputDatas'] if i['name'] not in('ires','cres','amount','ileft','cleft')]+[{'name':n,'value':f'${p}-{n}$'} for n in('ileft','cleft')]
    f.set(q,ch); f.results(q); f.publish(['What is matched','The number of the group'],'full or partial is known before the match is recorded')
except Exception: f.drop(); raise
