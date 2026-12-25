from fixlib import *
f=Flow('6b2abf90fde3866cd86e7a00','CRM-B15','crm')
try:
    st='6b2abf90fde3866cd86e7a1f'; code=f.id('The last day of that month')
    n=f.add('The month it closes in',FORMULA,'When it was made and last changed',{'actionId':'106','number':2,'execute':True,'type':2,'formulaValue':f'CONCAT(${st}-ctime$,"|",${st}-utime$)'},action='106')
    print(n); print(json.dumps({k:v for k,v in f.d(n).items() if k in('formulaValue','actionId','type','name')},ensure_ascii=False))
    def ch(d):
        d['inputDatas'].append({'name':'times','value':f'${n}-string_fx_id$','type':None,'nodeId':''})
        a="} else if (held >= 0 && today && closes !== held) {   // the card was moved: the last day of that month, this year or the next\n"
        assert a in d['code']
        d['code']=d['code'].replace(a,"} else if (held >= 0 && today && closes !== held && !(closes >= 0 && fresh(input.times))) {   // the card was moved: the last day of that month, this year or the next\n")
        b="function p2(n)"
        d['code']=d['code'].replace(b,"""// input.times: made|last changed. A new record that came with a date of its own keeps that date; the month follows it
function sec(s) { var t = String(s || '').match(/(\\d{4})-(\\d{1,2})-(\\d{1,2})[T ](\\d{1,2}):(\\d{1,2})(?::(\\d{1,2}))?/); return t ? Date.UTC(+t[1], +t[2] - 1, +t[3], +t[4], +t[5], +(t[6] || 0)) / 1000 : /^\\d{13}$/.test(s) ? +s / 1000 : -1; }
function fresh(s) { var t = String(s || '').split('|'), a = sec(t[0]), b = sec(t[1]); return a > 0 && b > 0 && b - a < 20; }
"""+b,1)
        d['code']=d['code'].replace("out = { key: '', clear: '', date: '' };","out = { key: '', clear: '', date: '' };",1)
    f.set(code,ch)
    f.diff(); f.publish(['The last day of that month','When it was made'],'a new opportunity that comes with a closing date of its own keeps it, also when it is made under another month')
except BaseException as e:
    print('ERR',repr(e)[:600]); f.drop()
