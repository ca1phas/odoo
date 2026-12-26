"""Download every Word/Excel print template as it is live now → print/old/<id>.docx, print/index.json (read only)"""
import json,subprocess,concurrent.futures as cf,os,re,urllib.request
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; J=[(d['ws'],d['wsId'],p) for d in json.load(open(f'{R}/health/prints.json')) for p in d['prints'] if p['type'] in(2,5)]
def one(t):
    ws,wid,p=t; q=subprocess.run(['hap','--profile','nocoly','--json','worksheet','print-template','info',wid,p['id']],capture_output=True,text=True,timeout=60)
    try: d=json.loads(q.stdout); d=d.get('data',d)
    except Exception: return ws,p['name'],p['id'],'?? '+(q.stdout+q.stderr)[:160]
    u=next((v for v in re.findall(r'https?://[^"\\\s]+',json.dumps(d)) if re.search(r'\.(docx|xlsx)',v) or 'download' in v.lower()),''); 
    if not u: return ws,p['name'],p['id'],'no link: '+json.dumps(d)[:200]
    f=f"{R}/print/old/{p['id']}.docx"
    if subprocess.run(['curl','-sS','-L','-m','50','-o',f,u.replace('\\u0026','&')]).returncode: return ws,p['name'],p['id'],'download failed'
    return ws,p['name'],p['id'],os.path.getsize(f)
with cf.ThreadPoolExecutor(8) as ex: r=list(ex.map(one,J))
json.dump(r,open(f'{R}/print/index.json','w'),ensure_ascii=False,indent=1); bad=[x for x in r if not isinstance(x[3],int) or x[3]<1500]; print(len(r),'templates, not fetched:',len(bad)); [print('  ',x) for x in bad[:6]]
