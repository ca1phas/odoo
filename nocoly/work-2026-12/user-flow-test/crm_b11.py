from wms_codetest import *
f=Flow('6ab3688b94093ab76be38d5c','CRM-B11','crm'); f.finding='CRM-B11, B12, B14'
try:
    C=f.id('Calculate Activity Due Date'); st='6ab3688b94093ab76be38d5e'
    row={c['controlName'].strip():c['controlId'] for c in Sheet('Activity Plan Launches','CRM-B11','crm').controls}
    def ch(d):
        c=d['code']; old='date.setUTCMonth(date.getUTCMonth() + direction * amount);'; assert c.count(old)==1
        new=('/* a month without this day ends on its last day: 31 January and one month is 28 February */ const day = date.getUTCDate(); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + direction * amount); '
             'date.setUTCDate(Math.min(day, new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()));')
        c=c.replace(old,new); old2='output = { dueDate: date.toISOString().slice(0, 10) };'; assert c.count(old2)==1
        d['code']=c.replace(old2,"/* in the morning of that day, so that the reminder does not come the night before */ output = { dueDate: date.toISOString().slice(0, 10) + ' 09:00' };")
        for x in d['inputDatas']:
            k={'interval':'Step Interval','unit':'Step Unit','timing':'Step Timing'}.get(x['name'])
            if k: x['value']=f'${st}-{row[k]}$'
    f.set(C,ch)
    for v in [('2027-01-31','1','Months','After Plan Date'),('2027-03-31','1','Months','Before Plan Date'),('2026-12-25','2','Weeks','After Plan Date'),('2027-01-15','12','Months','After Plan Date')]:
        codetest(f,C,dict(zip(('planDate','interval','unit','timing'),v)))
    f.remove('Find Source Plan Step',replaced=True)
    print(f.check()[1][:200]); f.diff()
    f.publish(['Calculate Activity Due Date','Find Source Plan Step'],'due date from the launch row of the step itself; months end on their last day; due at 09:00')
except BaseException: f.drop(); raise
