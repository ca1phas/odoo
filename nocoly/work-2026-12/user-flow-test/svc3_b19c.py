from fixlib import *
F=json.load(open('svc3_b19.json')); ISC=F['Is a copy (Service)']
f=Flow('6b2acc95ffa867db91a0d099','PRJ-B19','service')
try:
    st=f.id('A project is made from a template')
    def ch(d):
        a="  var a = day(input.start), b = day(input.end), c = day(input.tstart), d = day(input.tend);\n"; assert d['code'].count(a)==1
        d['code']=d['code'].replace(a,a+"  if (/^(1|true)$/i.test(flat(input.copy).trim())) { c = null; d = null; }          // made with Copy: it starts without dates\n")
        d['inputDatas'].append({'name':'copy','value':f'${st}-{ISC}$'})
    f.set('Its dates',ch); open('svc3_dates.js','w').write(f.code('Its dates') or f.d('Its dates')['code'])
    f.diff(); f.publish(['Its dates'],'a project made with Copy gets no dates from the first one')
except BaseException: f.drop(); raise
