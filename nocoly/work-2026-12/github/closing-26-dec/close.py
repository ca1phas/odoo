"""python3 close.py page | repairs | ids      brings the result page, the list of repairs and the ids into the checkout /home/user/odoo/nocoly"""
import json, os, re, shutil, subprocess, sys, time
from pathlib import Path
S = Path('/tmp/claude-0/s/904649822862/scratchpad'); C = Path('/home/user/odoo/nocoly'); O = C / 'artifacts/ems-user-flow-test'; SITE = S / 'report/site'; now = time.strftime('%Y-%m-%d %H:%M', time.gmtime(time.time() + 8 * 3600)); step = sys.argv[1]
if step == 'page':
    for a, b in (('index.html', 'src/page.html'), ('app.js', 'src/app.js'), ('style.css', 'src/style.css'), ('data.json', 'data.json')): shutil.copyfile(SITE / a, O / b)
    for f in (SITE / 'fonts').iterdir(): shutil.copyfile(f, O / 'src/fonts' / f.name)
    print(subprocess.run([sys.executable, str(O / 'build.py')], capture_output=True, text=True, check=True).stdout.strip())
if step == 'repairs':
    FX = json.load(open(S / 'report/fixes.json', encoding='utf-8')); os.chdir(S / 'uat'); sys.path.insert(0, '.'); import todo as T
    rep = []
    for i, o in FX.items():
        s = T.S.get(i)
        if s: rep.append(dict(id=i, title=T.T[i]['title'], state=o['state'], what=s['what'], left=s.get('left') or '', changed=s.get('objects') or [], undo=s.get('undo') or '', tested=s.get('test') or '', seen=s.get('seen') or '', second_test=(T.V.get(i) or {}).get('seen', '')))
    g = [json.loads(l) for l in open('fixes/service.jsonl', encoding='utf-8')]; g = [x for x in g if x['id'] == 'SVC-G11']
    if g and 'SVC-G11' not in FX: s = g[-1]; rep.append(dict(id='SVC-G11', title='A repair does not say whether its parts are there', state='built', what=s['what'], left=s.get('left') or '', changed=s.get('objects') or [], undo=s.get('undo') or '', tested=s.get('test') or '', seen=s.get('seen') or '', second_test=(T.V.get('SVC-G11') or {}).get('seen', '')))
    for x in map(json.loads, open('fixes/extra.jsonl', encoding='utf-8')): rep.append(dict(id=x['id'], title=x['title'], state='repaired', what=x['what'] + ' Cause: ' + x['cause'], left='', changed=[x['workflow']] if x.get('workflow') else [], undo=x.get('undo') or (f"back to version {x['before']}" if x.get('before') else ''), tested=x.get('test') or '', seen='', second_test=''))
    ch = []
    for l in open('fixes/changes.jsonl', encoding='utf-8'):
        o = json.loads(l); ch.append(dict(at='2026-' + o['at'], kind=o['kind'], name=o.get('name') or '', id=o.get('id') or '', finding=o.get('finding', ''), what=o.get('what') or '', steps=o.get('steps') or [], before=o['before'] if isinstance(o.get('before'), str) and re.fullmatch('[0-9a-f]{24}', o['before']) else ''))
    r = '{"read":"%s",\n"repairs":[\n%s\n],\n"changes":[\n%s\n]}\n' % (now, ',\n'.join(json.dumps(x, ensure_ascii=False) for x in rep), ',\n'.join(json.dumps(x, ensure_ascii=False) for x in ch)); (O / 'repairs.json').write_text(r, 'utf-8'); json.loads(r); print('repairs', len(rep), 'changes', len(ch), len(r) // 1024, 'KB')
if step == 'ids':
    t = (S / 'pr2/ids_add.py').read_text('utf-8').replace("/tmp/claude-0/s/904649822862/scratchpad/pr2/clone/nocoly/build/ids.json", str(C / 'build/ids.json')); (S / 'pr3/ids_now.py').write_text(t, 'utf-8'); print(subprocess.run([sys.executable, str(S / 'pr3/ids_now.py'), 'write'], cwd=S / 'uat', capture_output=True, text=True).stdout[-1500:])
