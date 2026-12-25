from wms_codetest import *
from fixlib import _fn,_clean
AT=ws_id('Activity Types'); AC=ws_id('Activities')
T=Sheet('Activity Types','CRM-B7','crm').controls; A=Sheet('Activities','CRM-B7','crm').controls
t={c['controlName'].strip():c for c in T}; a={c['controlName'].strip():c for c in A}
opt=lambda c,v:[o['key'] for o in c['options'] if o['value']==v][0]
f=Flow('6ab0d5be886e6e7c8b368e14','CRM-B7','crm')
try:
    st='6ab0d5be886e6e7c8b368e15'; up='6ab0d74f789584ded324f1e5'
    def one(name,after,src,srcws,fld):
        n=f.add(after,ACTION,name,action='20',ws=AT)
        f.set(n,{'appId':srcws,'appType':1,'actionId':'20','selectNodeId':src,'fields':[{'fieldId':fld,'type':0,'notEmptyActionField':True}],'executeType':2}); return n
    ty=one('The type of this activity',up,st,AC,a['Activity Types']['controlId'])
    print(json.dumps(f.d(ty),ensure_ascii=False)[:700])
    nx=one('The next activity type',ty,ty,AT,t['Next Activity']['controlId'])
    code='''const text = v => { if (Array.isArray(v)) v = v[0]; if (v && typeof v === 'object') v = v.value || v.key || v.name; return String(v === undefined || v === null ? '' : v).trim(); };
// The day the next activity is due: counted from the deadline of this one, or from today when its type says so.
const now = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
const due = text(input.due).replace('T', ' ');
const fromToday = /completion|%s/i.test(text(input.delayType)) || !/^\\d{4}-\\d{2}-\\d{2}/.test(due);
const base = (fromToday ? now : due).slice(0, 10).split('-').map(Number);
const time = /^\\d{2}:\\d{2}$/.test(due.slice(11, 16)) ? due.slice(11, 16) : '09:00';
const n = Number(text(input.schedule)) || 0;
const unit = text(input.unit);
const d = new Date(Date.UTC(base[0], base[1] - 1, base[2]));
if (/month|%s/i.test(unit)) {
  const last = new Date(Date.UTC(base[0], base[1] + n, 0)).getUTCDate();
  d.setUTCFullYear(base[0], base[1] - 1 + n, Math.min(base[2], last));
} else d.setUTCDate(d.getUTCDate() + n * (/week|%s/i.test(unit) ? 7 : 1));
const note = text(input.note).replace(/<(br|\\/p|\\/div|\\/li)[^>]*>/gi, '\\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
output = { dueDate: d.toISOString().slice(0, 10) + ' ' + time, summary: text(input.summary) || text(input.name), note };
''' % (opt(t['Delay Type'],'After Previous Activity Completion Date'),opt(t['Delay Unit'],'Months'),opt(t['Delay Unit'],'Weeks'))
    cs=f.add(nx,CODE,'When the next activity is due',action='102')
    g=lambda n,k:f'${n}-{t[k]["controlId"]}$'
    f.set(cs,{'actionId':'102','code':code,'inputDatas':[{'name':'due','value':f'${st}-{a["Due Date"]["controlId"]}$'},{'name':'schedule','value':g(nx,'Schedule')},{'name':'unit','value':g(nx,'Delay Unit')},{'name':'delayType','value':g(nx,'Delay Type')},{'name':'summary','value':g(nx,'Default Summary')},{'name':'name','value':g(nx,'Name')},{'name':'note','value':g(nx,'Default Note')}]})
    codetest(f,cs,{'due':'2026-01-31 14:30','schedule':'1','unit':'Months','delayType':'After Previous Activity Deadline','summary':'','name':'Send offer','note':'<p>A &amp; B</p><p>C</p>'})
    br=f.add(cs,BRANCH,'Does another activity follow?',extra={'gatewayType':2})
    f.show()
    json.dump(dict(ty=ty,nx=nx,cs=cs,br=br),open('crmlib_b7.json','w'))
    import pickle; pickle.dump({'info':f.info,'before':f.before,'backup':f.backup,'added':f.added},open('crm_b7.pkl','wb'))
except BaseException:
    f.drop(); raise
