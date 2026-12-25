import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
H="""// a day or a moment as EMS shows it: DD/MM/YYYY hh:mm:ss AM/PM
function dmy(s) { var m = /(\\d{4})-(\\d\\d?)-(\\d\\d?)(?:[ T](\\d\\d):(\\d\\d)(?::(\\d\\d))?)?/.exec(String(s === undefined || s === null ? '' : s)); if (!m) return ''; var h = Number(m[4]); return ('0' + m[3]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[1] + (m[4] ? ' ' + ('0' + (h % 12 || 12)).slice(-2) + ':' + m[5] + ':' + (m[6] || '00') + (h < 12 ? ' AM' : ' PM') : ''); }
"""
MAIL=[("' is expected for ' + (arrival || 'a date not set yet')","' is expected for ' + (dmy(arrival) || 'a date not set yet')"),("'The receipt is expected for ' + arrival + '.'","'The receipt is expected for ' + dmy(arrival) + '.'")]
SHEET=[("text(input.from).slice(0, 10) + ' to ' + text(input.to).slice(0, 10)","dmy(text(input.from).slice(0, 10)) + ' to ' + dmy(text(input.to).slice(0, 10))")]
NOTE=[("text: (meeting ? due.slice(0, 16) : due.slice(0, 10)) || '-'","text: dmy(meeting ? due : due.slice(0, 10)) || '-'")]
C=[('6b2b7b36f628c04aa351abb8',{'How long is it open?':[("' has been open since ' + start.slice(0, 10)","' has been open since ' + dmy(start.slice(0, 10))")]}),
 ('6b2a8b0fe4b29d3f7d891d94',{'The words of the email':MAIL}),('6b2bae4ff628c04aa386a5fe',{'The words of the email':MAIL}),
 ('6b2032949f49f7a967ff32db',{'Which of them overlap':[("'from ' + date(day(froms[i])) + ' to ' + date(Math.max(day(froms[i]), day(tos[i])))","'from ' + dmy(date(day(froms[i]))) + ' to ' + dmy(date(Math.max(day(froms[i]), day(tos[i]))))")]}),
 ('6b2c9ec7e4b29d3f7d41d8ff',{'May these dates stay?':[("reconciled up to ' + g + '","reconciled up to ' + dmy(g) + '"),("'\" of ' + b + '. Reconcile","'\" of ' + dmy(b) + '. Reconcile"),("', opened on ' + o + '.'","', opened on ' + dmy(o) + '.'")]}),
 ('6b2ac635ffa867db919931ed',{'What the statement says':[("name: text(input.name) + ' - ' + today,","name: text(input.name) + ' - ' + dmy(today),")]}),
 ('6b2ac7c9f628c04aa3d501c9',{'Name it after the project':SHEET,'Name it after the employee':SHEET}),
 ('6aec5f4c8f86b2865687c20e',{"What LHDN's answer means":[("var now = text(input.now).slice(0, 16)","var now = dmy(text(input.now))")]}),
 ('6b2abcffffa867db918ae5ae',{'What the print says':[("' due if paid before ' + day(input.disc)","' due if paid before ' + dmy(day(input.disc))"),("' due on ' + p.on)","' due on ' + dmy(p.on))"),("(r.back ? 'Reversed on ' : 'Paid on ') + r.on;","(r.back ? 'Reversed on ' : 'Paid on ') + dmy(r.on);")]}),
 ('6ab10e4da2c872a5c13097b2',{'The date in words':NOTE}),('6ab10dc194093ab76bccc25b',{'The date in words':NOTE}),
 ('6b2bac23fde3866cd84e16de',{'What the closing entry is':[("'No tax was booked from ' + from + ' to ' + to + '","'No tax was booked from ' + dmy(from) + ' to ' + dmy(to) + '"),("var ref = report + ' ' + from + ' – ' + to;","var ref = report + ' ' + dmy(from) + ' – ' + dmy(to);")]})]
def new(js,prs):
    for a,b in prs:
        if js.count(a)!=1: raise Stop(f'{js.count(a)} places instead of one: {a[:80]}')
        js=js.replace(a,b)
    k=js.find('\n') if js.lstrip().startswith('//') else -1
    return H+js
if __name__=='__main__':
    if sys.argv[1]=='make':
        sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/dates'); os.chdir('/tmp/claude-0/s/904649822862/scratchpad/dates'); from uses import F; from codes import src
        A=json.load(open('fuzz_all.json')); out=[]
        for w,ns in C:
            for nn,prs in ns.items():
                n=[n for n in F[w]['nodes'] if n['type']==14 and n['name']==nn]
                if len(n)!=1: print(w,nn,'steps:',len(n)); continue
                try: js=new(src(n[0]['d']),prs)
                except Stop as e: print(F[w]['name'],nn,'NOT POSSIBLE',e); continue
                x=[a for a in A if a['node']==n[0]['id']][0]; out.append({**x,'old':x['code'],'code':js}); print('fits:',F[w]['name'],'/',nn)
        json.dump(out,open('fuzz_new.json','w'),ensure_ascii=False)
    else:
        for w,ns in C:
            i=wf_info(w)
            try:
                f=Flow(w,'DATES','dates')
                try:
                    done=[]
                    for nn,prs in ns.items():
                        nid=[r['id'] for r in f.rows if r['type']==14 and r['name']==nn][0]; js=f.code(nid)
                        if 'function dmy(' in js: continue
                        f.set(nid,lambda d,js=js,prs=prs: d.update(code=new(js,prs))); done.append(nn)
                    if done: f.publish(done,'The text writes its dates as DD/MM/YYYY (Travis, 25 Dec)')
                    else: f.drop()
                except BaseException: f.drop(); raise
            except BaseException as e: print('!!',i['name'],str(e)[:300])
