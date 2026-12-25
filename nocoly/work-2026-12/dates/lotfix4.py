"""WMSD-B5 step 4: the change of the own stock uses the line's own base quantity (not the posted one that comes down from the transfer), and the lot's total counts the lines that are Done."""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
B_,A,B='6ac5a7fa91143e1169ecfa91','6b2e9fe94c38d63d3e8423c1','6b2e9fe94c38d63d3e8423c2'; N='6b2ea0273c113f1770646cb7'; OH='6b2d190e3c113f177063c2a2'; REV='6ac327555e337edf2bf1bfab'
own=lambda x:f'IF(OR(${x}$=="Internal",${x}$=="Transit"),1,0)'; EXP=f'IF(ISBLANK(${B_}$),0,${B_}$*({own(B)}-{own(A)}))'
FILT=[{'controlId':'6ac3239c0e590eb436fe2dec','dataType':11,'spliceType':1,'filterType':51,'dateRange':0,'dateRangeType':0,'value':'','values':['74349f32-44c3-4958-918a-76e94e66c1de'],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}]
def again(f):
    for k in range(5):
        try: return f()
        except Stop as e: print(str(e)[:200]); time.sleep(3)
def one():
    L=Sheet('Stock Move Lines','WMSD-B5','wms'); L.change({N:{'dataSource':json.dumps({'type':'mdfunction','expression':EXP,'status':1}),'desc':'How much this line adds to or takes from the stock in your own locations and on its way between them, once it is done.'}},'uses the base quantity of the line, not the posted quantity: a change that comes down from the transfer through a look-up makes HAP leave out the second shelf of a lot')
def two():
    T=Sheet('Lots & Serial Numbers','WMSD-B5','wms'); T.change({OH:lambda c:(c.update(dataSource=f'${REV}$',sourceControlId=N),c['advancedSetting'].update(filters=json.dumps(FILT)))},'the quantity of a lot adds up its movements that are done, no longer its shelves'); c=T.c(OH); print({k:c.get(k) for k in('dataSource','sourceControlId','enumDefault','dot','fieldPermission')},c['advancedSetting'].get('filters'))
again(one); again(two)
