#!/usr/bin/env python3
"""The Word templates in the app.      python3 live.py check | put | back   <name or id> … | all      [--anyway]
check  only compares         put  new/<id>.docx goes live         back  old/<id>.docx, the file of before the redesign, goes live again
Every file is read back and compared. put and back leave a template alone when its live file is none of ours: then somebody changed it in the app; look at it first, then --anyway.
The id of the template and the file name that users see stay the same, so the workflows that print go on working."""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PRINTS = {p['id']: (d['wsId'], p) for d in json.load(open('../health/prints.json')) for p in d['prints']}; NAME = {x[2]: x[1] for x in json.load(open('index.json'))}
OURS = json.load(open('put.json')) if os.path.exists('put.json') else {}
def sha(b): return hashlib.sha256(b).hexdigest()[:16]
def read(path): return open(path, 'rb').read() if os.path.exists(path) else b''
def hap(*a):
    q = subprocess.run(['hap', '--profile', 'nocoly', '--json', 'worksheet', 'print-template', *a], capture_output=True, text=True, timeout=110)
    try: return json.loads(q.stdout)
    except ValueError: sys.exit('hap says: ' + (q.stdout + q.stderr)[:300])
def live(i):
    d = json.dumps(hap('info', PRINTS[i][0], i)); u = next(v for v in re.findall(r'https?://[^"\\\s]+', d) if '.docx' in v); t = tempfile.mktemp()
    subprocess.run(['curl', '-sS', '-L', '-m', '60', '-o', t, u.replace('\\u0026', '&')], check=True); return read(t)
def state(i, b): return 'new' if b == read(f'new/{i}.docx') else 'old' if b == read(f'old/{i}.docx') else 'an earlier one of ours' if sha(b) in OURS.get(i, []) else 'CHANGED BY SOMEBODY ELSE'
def main(do, *who):
    anyway = '--anyway' in who; who = [w for w in who if w != '--anyway']
    ids = [i for i in NAME if os.path.exists(f'new/{i}.docx')] if who == ['all'] else [i for w in who for i in NAME if w in (i, NAME[i])]
    if do not in ('check', 'put', 'back') or not ids: sys.exit(__doc__)
    for i in ids:
        b = live(i); s = state(i, b)
        if s == 'new' and sha(b) not in OURS.get(i, []): OURS.setdefault(i, []).append(sha(b)); json.dump(OURS, open('put.json', 'w'), indent=1)
        want = {'put': 'new', 'back': 'old'}.get(do)
        if do == 'check' or s == want: print(f'{NAME[i]}: live is {s}'); continue
        if s.startswith('CHANGED') and not anyway: print(f'{NAME[i]}: LEFT ALONE, live is {s}'); continue
        folder = tempfile.mkdtemp(); f = os.path.join(folder, PRINTS[i][1].get('formName') or NAME[i] + '.docx'); shutil.copy(f'{want}/{i}.docx', f)
        OURS.setdefault(i, []).append(sha(read(f))); json.dump(OURS, open('put.json', 'w'), indent=1)
        hap('replace-file', PRINTS[i][0], i, '--file', f); print(f'{NAME[i]}: {s} → {state(i, live(i))}', flush=True)
main(*sys.argv[1:]) if len(sys.argv) > 2 else print(__doc__)
