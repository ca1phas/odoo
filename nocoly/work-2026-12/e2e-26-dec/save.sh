#!/bin/bash
# Copy the work of the test into the repository, look for private data, commit and push.   ./save.sh "message"
set -e
U=/tmp/claude-0/s/540252497051/scratchpad/uft; G=/home/user/odoo; D=$G/nocoly/work-2026-12/e2e-26-dec
cd $U; mkdir -p $D/{lib,flows,tests,results,verdicts,rounds,sweep,extra-topics}
cp fl t vd *.py *.js save.sh GUIDE-FLOWS.md GUIDE-TEST.md GUIDE-STEADY.md RUNLOG.md limits.json modules.json requests.json $D/; python3 request_log.py >/dev/null
cp lib/*.js $D/lib/; cp sheets/extra.md $D/extra-topics/how.md; cp old/extra.md $D/extra-topics/topics.md
python3 - $U $D <<'P'
import os,shutil,sys
U,D=sys.argv[1:3]
import re
OK=re.compile(r'@(([\w-]+\.)*example\.(com|org|net|test)|test\.|nocoly-test)',re.I)
def firm(t): return re.sub(r'\b\d{6}-\d{2}-\d{4}\b','<identity no.>',re.sub(r'\bIG\d{9,13}\b','<tax no.>',t))      # numbers of people; those of the company may be public (Travis, 26 Dec)
def mask(t):
    t=re.sub(r'[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}',lambda m:m[0] if OK.search(m[0]) else '<e-mail>',t)
    t=re.sub(r'(?<![\d.])\+?60[ -]?\d{1,2}[ -]?\d{3,4}[ -]?\d{4}(?!\d)',lambda m:m[0] if '123456789' in re.sub(r'\D','',m[0]) or '2287654' in re.sub(r'\D','',m[0]) else '<phone>',t)
    return re.sub(r'https://[\w./-]*/(public|form|r|share)/[\w/-]{12,}','<link>',t)
def copy(sub,ends,skip=()):
    for r,ds,fs in os.walk(f'{U}/{sub}'):
        ds[:]=[d for d in ds if d not in('dev','state','shots','node_modules','dist') and not d.startswith('try') and not (sub=='fixes/work' and (d in('nocoly','deck_before') or d.startswith('brand')))]
        for f in fs:
            if not f.endswith(ends) or f in skip or f.startswith('E2E-DEV') or 'E2E-MASTER-99' in f: continue
            if sub=='fixes/work' and os.path.getsize(os.path.join(r,f))>300000: continue
            p=os.path.join(r,f); q=os.path.join(D,os.path.relpath(p,U)); os.makedirs(os.path.dirname(q),exist_ok=True); t=mask(open(p,encoding='utf-8',errors='replace').read()); open(q,'w',encoding='utf-8').write(firm(t) if sub in('results','rounds','verdicts','steady') else t)
A=os.path.join(D,'../../artifacts/ems-e2e-test'); os.makedirs(A,exist_ok=True); os.makedirs(f'{D}/page',exist_ok=True)
for f in ('report.py','index.html','SPEC.md'):
    if os.path.exists(f'{U}/page/{f}'): shutil.copyfile(f'{U}/page/{f}',f'{D}/page/{f}')
if os.path.exists(f'{U}/page/standalone.html'): shutil.copyfile(f'{U}/page/standalone.html',f'{A}/index.html')      # opens from disk; private data is masked by report.py
os.makedirs(f'{D}/mail',exist_ok=True)
for f in os.listdir(f'{U}/mail') if os.path.isdir(f'{U}/mail') else []:
    if f.endswith(('.js','.py','.md')): shutil.copyfile(f'{U}/mail/{f}',f'{D}/mail/{f}')
for sub,ok in (('health',('.py','.md','lost-findings.json')),('fixes',('.py','.md','changes.jsonl')),('fixes/me',('.py',)),('night',('MORNING.txt','.js','.sh','.py'))):
    if os.path.isdir(f'{U}/{sub}'):
        os.makedirs(f'{D}/{sub}',exist_ok=True)
        for f in os.listdir(f'{U}/{sub}'):
            if f.endswith(ok) and os.path.isfile(f'{U}/{sub}/{f}'): shutil.copyfile(f'{U}/{sub}/{f}',f'{D}/{sub}/{f}')
for sub in ('print','print/old','print/new'):
    if os.path.isdir(f'{U}/{sub}'):
        os.makedirs(f'{D}/{sub}',exist_ok=True)
        for f in os.listdir(f'{U}/{sub}'):
            if f.endswith(('.py','.md','.json','.docx')): shutil.copyfile(f'{U}/{sub}/{f}',f'{D}/{sub}/{f}')
if os.path.exists(f'{U}/COOKBOOK.md'): shutil.copyfile(f'{U}/COOKBOOK.md',f'{D}/COOKBOOK.md')
copy('flows',('.json',),('dev.json',)); copy('tests',('.js',)); copy('results',('.jsonl',),('dev.jsonl',)); copy('verdicts',('.json',)); copy('rounds',('.jsonl','.json'),('dev.jsonl',)); copy('sweep',('.jsonl',)); copy('fixes/work',('.py','.js','.sh')); copy('fixes/salesr',('.py','.js','.sh'))      # every script of the repairs, private data masked
copy('steady',('.md','.py','.sh','.jsonl'))
P
# private data must not leave: e-mail addresses, phone numbers, keys, share links
for X in $D $G/nocoly/artifacts/ems-e2e-test; do
python3 - $X <<'P'
import os,re,sys
bad=[]; ok=re.compile(r'@(([\w-]+\.)*example\.(com|org|net|test)|test\.|nocoly-test|users\.noreply|anthropic\.com)',re.I)
for r,_,fs in os.walk(sys.argv[1]):
    for f in fs:
        p=os.path.join(r,f)
        try: s=open(p,encoding='utf-8').read()
        except Exception: continue
        n=p[len(sys.argv[1])+1:]
        for m in re.finditer(r'[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]+\.[A-Za-z.]{2,}',s):
            if not ok.search(m[0]): bad.append((n,'e-mail',re.sub(r'(?<=^..).*(?=@)','…',m[0])))
        for m in re.finditer(r'(pat_[A-Za-z0-9]{12,}|sk-[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|Bearer [A-Za-z0-9._-]{20,}|/public/(record|form|print|view)/[0-9a-f]{16,}|/form/[0-9a-f]{24,})',s): bad.append((n,'key or link',m[0][:12]+'…'))
        for m in re.finditer(r'(?<![\d.])(\+?60[ -]?1\d[ -]?\d{3,4}[ -]?\d{4})(?!\d)',s):
            if '123456789' not in re.sub(r'\D','',m[0]) and '00000' not in re.sub(r'\D','',m[0]): bad.append((n,'phone',m[0][:6]+'…'))      # 012-345 6789 is the invented number of the flows
if bad:
    print('NOT SAVED, private data?'); [print('  ',*b) for b in sorted(set(bad))[:20]]; sys.exit(9)
print('no private data found')
P
done
cd $G; git add nocoly CLAUDE.md; if git diff --cached --quiet; then echo 'nothing new'; exit 0; fi
git commit -q -m "${1:-nocoly: user-flow test of 26 to 28 December, results so far}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01JA1QJWYhm6f6Z1hzdoqgMf"
for i in 1 2 3 4; do if git push -q -u origin travis/ems-end-to-end-test-2026-12-26; then echo "pushed $(git rev-parse --short HEAD)"; exit 0; fi; sleep $((2**i)); done; echo 'push failed'; exit 1
