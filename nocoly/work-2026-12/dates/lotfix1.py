"""WMSD-B5 step 1: on Stock Move Lines the kind of the From and To location (look-ups) and the change of the own stock (function). Hidden helpers; nothing reads them yet."""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
L=Sheet('Stock Move Lines','WMSD-B5','wms'); names={c['controlName']:c['controlId'] for c in L.controls}; KIND='6ac322a50e590eb436fe2d70'
look=lambda n,through,alias,d:{'controlName':n,'type':30,'dataSource':f'${through}$','sourceControlId':KIND,'sourceControlType':11,'strDefault':'00','enumDefault':1,'fieldPermission':'011','advancedSetting':{'sorttype':'en'},'alias':alias,'desc':d}
A,B='Location Type of From (Service)','Location Type of To (Service)'; need=[]
if A not in names: need.append(look(A,'6ac327555e337edf2bf1bfa8','x_src_usage','What kind of location the goods leave.'))
if B not in names: need.append(look(B,'6ac327555e337edf2bf1bfa6','x_dest_usage','What kind of location the goods go to.'))
if need: print(L.add(need,'hidden look-ups: the kind of the From and the To location of a line, for the quantity of a lot'))
for v in('10','00'):
    for k in range(4):
        try: L=Sheet('Stock Move Lines','WMSD-B5','wms'); L.change({A:{'strDefault':v},B:{'strDefault':v}},'filled on the old lines (shown only, then stored again)'); break
        except Stop as e: print(str(e)[:160]); time.sleep(3)
    time.sleep(4)
L=Sheet('Stock Move Lines','WMSD-B5','wms'); print([(c['controlName'],c['controlId'],c['strDefault'],c['fieldPermission']) for c in L.controls if c['controlName'] in(A,B)])
