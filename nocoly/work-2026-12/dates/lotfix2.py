"""WMSD-B5 step 2: the function field: what a posted line changes in the own stock (+ into, - out of internal and transit locations)."""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
L=Sheet('Stock Move Lines','WMSD-B5','wms'); names={c['controlName']:c['controlId'] for c in L.controls}; P='6ac5a81f0e590eb436fe627f'; A,B='6b2e9fe94c38d63d3e8423c1','6b2e9fe94c38d63d3e8423c2'; N='Change of Own Stock (Service)'
own=lambda x:f'IF(OR(${x}$=="Internal",${x}$=="Transit"),1,0)'
EXP=f'IF(ISBLANK(${P}$),0,${P}$*({own(B)}-{own(A)}))'; src=lambda e:json.dumps({'type':'mdfunction','expression':e,'status':1})
if N not in names:
    print(L.add([{'controlName':N,'type':53,'dataSource':src(EXP.replace('),1,0)-','),1,0)-0-')),'enumDefault2':6,'dot':6,'fieldPermission':'011','advancedSetting':{'sorttype':'en'},'alias':'x_own_change','desc':'How much this line adds to or takes from the stock in your own locations and on its way between them.'}],'hidden function: what a posted line changes in the own stock, for the quantity of a lot'))
    time.sleep(2)
for k in range(4):
    try: L=Sheet('Stock Move Lines','WMSD-B5','wms'); L.change({N:{'dataSource':src(EXP)}},'computed on the old lines'); break
    except Stop as e: print(str(e)[:200]); time.sleep(3)
c=L.c(N); print(c['controlId'],c['type'],c.get('dataSource')[:400],c.get('dot'),c.get('enumDefault2'),c['fieldPermission'])
