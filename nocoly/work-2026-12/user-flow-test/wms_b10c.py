import copy
from wms_codetest import *
f = Flow('6b0f81ded8ba16a402f3b622','WMS-B10','wms')
try:
    code = open('wmslib/b10_day.js').read()
    T = f.add('Its owner', ACTION, 'Its transfer, for the planned day', {'selectNodeId':'6b0f81ded8ba16a402f3b624','actionId':'20','fields':[{'fieldId':'6ac327555e337edf2bf1bf5c','type':29,'enumDefault':1,'notEmptyActionField':True}],'executeType':2}, action='20', ws=f.d('The transfer')['appId'])
    n = f.add('Its transfer, for the planned day', CODE, 'The day the goods are needed', {'inputDatas': [{'name':'transfer','value':f'${T}-6ac313b75e337edf2bf1ba07$'},{'name': 'planned', 'value': '$6b0f81ded8ba16a402f3b624-6ac322a60e590eb436fe2d96$'}], 'code': code, 'maxRetries': 1}, action='102')
    codetest(f, n, {'transfer':'2027-03-01 09:00:00','planned':''})
    REM = '6b10cd53a62994a5e396e9c0'
    names = ['Free stock for full packagings','Free stock under the source location, newest first','Free stock with a removal date, earliest first','Free stock under the source location, closest location first','Free stock under the source location, for least packages','Free stock under the source location, oldest first']
    def cond(nid, c, v=None): return {"nodeId": nid, "nodeType": 13, "appType": 1, "actionId": "400", "filedId": REM, "sourceType": 16, "filedTypeId": 16, "enumDefault": 1, "conditionId": c, **({"conditionValues": v} if v else {})}
    val = [{"nodeId": n, "nodeType": 14, "appType": 12, "actionId": "102", "controlId": "day"}]
    for name in names:
        nid = f.id(name)
        def ch(d):
            fl = d['filters']; assert len(fl) == 1 and len(fl[0]['conditions']) == 1, name
            base = fl[0]['conditions'][0]
            if 'earliest' in name: base.append(cond(nid,'40',val))
            else: d['filters'] = [{'spliceType':2,'conditions':[copy.deepcopy(base)+[cond(nid,'8')]]},{'spliceType':2,'conditions':[copy.deepcopy(base)+[cond(nid,'40',val)]]}]
        f.set(name, ch)
        print('   ', [(x['spliceType'],[[(c['filedId'][-5:],c['conditionId']) for c in g] for g in x['conditions']]) for x in f.det[nid]['filters']])
    f.publish(["The day the goods are needed","Its transfer, for the planned day"]+names,"Goods whose removal date is before the planned day of the transfer are not reserved any more, in every removal strategy")
except BaseException:
    f.drop(); raise
