"""rep.py: exact replacements in S/deck/wp, each must match once. run([(file, old, new), …])"""
import sys
SRC='/tmp/claude-0/s/904649822862/scratchpad/deck/wp/'
def run(edits):
    files={}; bad=0
    for i,(f,a,b) in enumerate(edits):
        t=files.setdefault(f,open(SRC+f,encoding='utf-8').read()); n=t.count(a)
        if n!=1: print(f'EDIT {i} in {f}: found {n} times: {a[:90]!r}'); bad+=1; continue
        files[f]=t.replace(a,b)
    if bad: sys.exit('nothing written')
    for f,t in files.items(): open(SRC+f,'w',encoding='utf-8').write(t)
    print(len(edits),'edits in',len(files),'files')
