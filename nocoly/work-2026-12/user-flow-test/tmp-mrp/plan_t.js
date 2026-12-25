const fs=require('fs'); const c=fs.readFileSync(__dirname+'/plan.js','utf8'); const run=input=>{let output; eval(c); return output};
const H={day:['["6d134196-x"]','["6d134196-x"]','["e300698c-x"]'],dayFrom:['09:00','13:00','09:00'],dayTo:['12:00','18:00','18:00'],daySchedule:['S','S','S']};
const wc={wc:['A','B'],wcHours:['S','']};
const t=(n,i,e)=>{const r=run(i); const g=r.any==='1'?JSON.stringify(Object.values(JSON.parse(r.plan))):r.say; console.log(g===e?'ok  ':'FAIL',n,g)};
// 2026-12-28 is a Monday
t('two after each other, across lunch',{...H,...wc,start:'2026-12-28 11:30:00',now:'2026-12-25 10:00',id:['1','2'],center:['A','B'],minutes:['60.00','40']},'[["2026-12-28 11:30","2026-12-28 13:30"],["2026-12-28 13:30","2026-12-28 14:10"]]');
t('weekend waits for Monday, now counts',{...H,...wc,start:'2026-12-20 08:00',now:'2026-12-25 10:05:20',id:['1'],center:['A'],minutes:['30']},'[["2026-12-28 09:00","2026-12-28 09:30"]]');
t('other work is planned',{...H,...wc,start:'2026-12-28 09:00',now:'2026-12-25 10:05',id:['1'],center:['A'],minutes:['60'],busyCenter:['A'],busyFrom:['2026-12-28 09:30:00'],busyTo:['2026-12-28 11:30:00']},'[["2026-12-28 11:30","2026-12-28 13:30"]]');
t('day and night',{...H,...wc,start:'2026-12-26 23:30',now:'2026-12-25 10:05',id:['1','2'],center:['B','B'],minutes:['45','10']},'[["2026-12-26 23:30","2026-12-27 00:15"],["2026-12-27 00:15","2026-12-27 00:25"]]');
t('over two days',{...H,...wc,start:'2026-12-28 17:00',now:'2026-12-25 10:05',id:['1'],center:['A'],minutes:['120']},'[["2026-12-28 17:00","2026-12-29 10:00"]]');
t('nothing open',{...H,...wc,start:'2026-12-28 17:00',now:'2026-12-25 10:05',id:[]},'There is no open work order to plan.');

t('only a number of hours',{day:['["6d134196-x"]'],dayFrom:[''],dayTo:[''],dayHours:['8.00'],daySchedule:['S'],...wc,start:'2026-12-26 10:00',now:'2026-12-25 10:05',id:['1'],center:['A'],minutes:['30']},'[["2026-12-28 08:00","2026-12-28 08:30"]]');
t('no hours at all',{day:['["6d134196-x"]'],dayFrom:[''],dayTo:[''],dayHours:[''],daySchedule:['S'],...wc,start:'2026-12-26 10:00',now:'2026-12-25 10:05',id:['1'],center:['A'],minutes:['30']},'The working hours of a work center have no days yet. Add them, or empty Working Hours on the work center.');
t('after the one in progress',{...H,...wc,start:'2026-12-28 09:00',now:'2026-12-28 10:05',id:['2'],center:['B'],minutes:['40'],runningTo:['2026-12-28 11:00:00']},'[["2026-12-28 11:00","2026-12-28 11:40"]]');
t('the one in progress is late',{...H,...wc,start:'2026-12-28 09:00',now:'2026-12-28 12:05',id:['2'],center:['B'],minutes:['40'],runningTo:['2026-12-28 11:00:00']},'[["2026-12-28 12:05","2026-12-28 12:45"]]');
t('none in progress',{...H,...wc,start:'2026-12-28 09:00',now:'2026-12-25 12:05',id:['2'],center:['B'],minutes:['40'],runningTo:''},'[["2026-12-28 09:00","2026-12-28 09:40"]]');
