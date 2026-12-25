from fixlib import *
f=Flow('6b222633a418ccd6c0c04b89','SALES-B9','wms3')
CAN='b8679c1c-9a44-4f34-8751-f6906ad30d9f'
try:
    st=f.d('Trigger by worksheet')
    def ch(d):
        c=copy.deepcopy(d['conditions'][0][1]); c.update({'filedId':'6ac322a60e590eb436fe2d95','filedValue':'Status','filedTypeId':11,'conditionId':'10','advancedSetting':{},'sourceType':0,'enumDefault':0,'conditionValues':[{'value':{'key':CAN,'value':'Cancelled','isDeleted':False,'index':7}}]})
        d['conditions'][0].append(c)
    f.set('Its operation with the earliest Deadline',ch)
    f.publish(['Its operation with the earliest Deadline'],'cancelled operations no longer count for the Deadline of the transfer')
    print(json.dumps(f.d('Its operation with the earliest Deadline')['conditions'][0][-1],ensure_ascii=False)[:700])
except BaseException as e:
    print('ERR',e); f.drop()
