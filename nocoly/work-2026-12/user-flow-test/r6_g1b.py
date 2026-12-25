from fixlib import *
f=Flow('6b2bac23fde3866cd84e16de','FINB-G1','finance')
try:
  def a(d):
    g=d['filters'][0]['conditions'][0]; x=copy.deepcopy(g[0]); x.update(filedId='6aa8f6c81204328eb1af1677',filedValue='Sequence Prefix',filedTypeId=2,enumDefault=0,conditionId='1',conditionValues=[{'value':'TAX'}],sourceType=0); g.append(x)
  f.set('The journal it goes in',a)
  o="'There is no journal of the type Miscellaneous in use to book it in.'"
  def b(d): assert d['code'].count(o)==1; d['code']=d['code'].replace(o,"'There is no journal of the type Miscellaneous with the Sequence Prefix TAX (Tax Returns) in use to book it in.'")
  f.set('What the closing entry is',b)
  f.publish(['The journal it goes in','What the closing entry is'],'the closing entry goes to the journal Tax Returns')
except Exception as e: print('ERR',str(e)[:500]); f.drop()
