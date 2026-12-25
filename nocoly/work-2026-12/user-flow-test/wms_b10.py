import copy
from fixlib import *
from fixlib import _canon
f = Flow('6b0f81ded8ba16a402f3b622','WMS-B10','wms')
try:
    code = """// Goods are taken for the day the operation is planned for: a lot that has to be taken out of stock before that day is left out.
// Without a planned day: now (Singapore time, as the app shows it).
var t = String(input.planned === undefined || input.planned === null ? '' : input.planned).trim().replace('T', ' ');
if (!/^\\d{4}-\\d{2}-\\d{2}/.test(t)) t = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
if (t.length === 10) t += ' 00:00:00';
if (t.length === 16) t += ':00';
output = {day: t.slice(0, 19)};
"""
    n = f.add('Its owner', CODE, 'The day the goods are needed', {'inputDatas': [{'name': 'planned', 'value': '$6b0f81ded8ba16a402f3b624-6ac322a60e590eb436fe2d96$'}], 'code': code, 'maxRetries': 1}, action='102')
    REM = '6b10cd53a62994a5e396e9c0'
    names = ['Free stock for full packagings','Free stock under the source location, newest first','Free stock with a removal date, earliest first','Free stock under the source location, closest location first','Free stock under the source location, for least packages','Free stock under the source location, oldest first']
    def ge(nid): return {"nodeId": nid, "nodeType": 13, "appType": 1, "actionId": "400", "filedId": REM, "sourceType": 16, "filedTypeId": 16, "enumDefault": 1, "conditionId": "40", "conditionValues": [{"nodeId": n, "nodeType": 14, "appType": 12, "actionId": "102", "controlId": "day"}]}
    def empty(nid): return {"nodeId": nid, "nodeType": 13, "appType": 1, "actionId": "400", "filedId": REM, "sourceType": 16, "filedTypeId": 16, "enumDefault": 1, "conditionId": "8"}
    for name in names:
        nid = f.id(name)
        def ch(d):
            fl = d['filters']; assert len(fl) == 1 and len(fl[0]['conditions']) == 1, name
            base = fl[0]['conditions'][0]
            if 'earliest' in name: base.append(ge(nid))
            else: fl[0]['conditions'] = [copy.deepcopy(base) + [empty(nid)], copy.deepcopy(base) + [ge(nid)]]
        f.set(name, ch)
    print(json.dumps(_canon(f.det[f.id(names[2])]['filters']))[-700:])
    print(json.dumps([[(c['filedId'][-5:],c['conditionId']) for c in g] for b in f.det[f.id(names[5])]['filters'] for g in b['conditions']]))
    print(json.dumps(f.det[n].get('inputDatas')))
except BaseException:
    f.drop(); raise
import pickle; pickle.dump({'info':f.info,'before':f.before,'backup':f.backup,'added':f.added}, open('wmslib/b10.pkl','wb'))
