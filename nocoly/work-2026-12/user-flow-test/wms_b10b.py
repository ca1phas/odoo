from wms_codetest import *
f = Flow('6b0f81ded8ba16a402f3b622','WMS-B10','wms')
try:
    T = f.add('Its owner', ACTION, 'Its transfer, for the planned day', {'selectNodeId':'6b0f81ded8ba16a402f3b624','actionId':'20','fields':[{'fieldId':'6ac327555e337edf2bf1bf5c','type':29,'enumDefault':1,'notEmptyActionField':True}],'executeType':2}, action='20', ws=f.d('The transfer')['appId'])
    n = f.id('The day the goods are needed'); print([r['name'] for r in f.rows[:9]])
    def ch(d):
        d['inputDatas'] = [{'name':'transfer','value':f'${T}-6ac313b75e337edf2bf1ba07$'}] + d['inputDatas']
        d['code'] = d['code'].replace("var t = String(input.planned === undefined || input.planned === null ? '' : input.planned).trim().replace('T', ' ');\nif (!/^\\d{4}-\\d{2}-\\d{2}/.test(t)) t =", "function day(v) { v = String(v === undefined || v === null ? '' : v).trim().replace('T', ' '); return /^\\d{4}-\\d{2}-\\d{2}/.test(v) ? v : ''; }\nvar t = day(input.transfer) || day(input.planned);   // the transfer's planned day, else the operation's own\nif (!t) t =")
        assert 'function day' in d['code']
    f.set(n, ch); print(f.code(n))
    codetest(f, n, {'transfer':'2027-03-01 09:00:00','planned':''})
    f.publish(['The day the goods are needed','Its transfer, for the planned day'],'The planned day is the Scheduled Date of the transfer, or of the operation when it has no transfer')
except BaseException as e:
    f.drop(); raise
