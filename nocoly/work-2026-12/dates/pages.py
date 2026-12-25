import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import subprocess
r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); r=r.get('data',r); P=[]
def walk(l,p=''):
    for x in l or []:
        for w in x.get('workSheetInfo') or []:
            if w.get('type')==1: P.append((w['workSheetName'],w['workSheetId'],x['appSectionId']))
        walk(x.get('childSections'))
walk(r['sections']); print(len(P),'pages'); json.dump(P,open('../dates/pages.json','w'),ensure_ascii=False)
js="""await page.setViewportSize({width:1500,height:1400}); for(const x of LIST){ try{ await page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/'+x[2]+'/'+x[1],{waitUntil:'domcontentloaded',timeout:20000}); await page.waitForTimeout(7500); await page.mouse.move(700,900); await page.mouse.wheel(0,2500); await page.waitForTimeout(1800); const t=await page.evaluate(()=>document.body.innerText+' '+[...document.querySelectorAll('svg text,canvas')].map(e=>e.textContent).join(' ')); const f=(re)=>[...new Set((t.match(re)||[]))].slice(0,6).join(' | '); log(x[0],'| new',f(/\\b\\d{2}\\/\\d{2}\\/\\d{4}/g),'| iso',f(/\\b20\\d{2}-\\d{2}(-\\d{2})?\\b/g),'| other',f(/\\b20\\d{2}[\\/年]\\d{1,2}([\\/月]\\d{1,2})?|\\b\\d{1,2}\\/20\\d{2}\\b/g)); }catch(e){ log(x[0],'ERR',e.message.slice(0,80)); } }"""
ps=[]
for k,tag in enumerate(('ga','gb','gc')):
    part=P[k::3]; p=subprocess.Popen(['./e','-t','115',tag],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True); p.stdin.write('const LIST='+json.dumps(part,ensure_ascii=False)+';\n'+js); p.stdin.close(); ps.append(p)
for p in ps: print('\n'.join(l[:420] for l in p.stdout.read().splitlines() if 'NOTE' not in l and l.strip()))
