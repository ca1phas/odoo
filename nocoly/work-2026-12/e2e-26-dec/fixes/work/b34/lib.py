import sys, json, time, datetime as dt, concurrent.futures as cf
sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33','/tmp/claude-0/s/540252497051/scratchpad/uft']
from q import *
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
_F={}
def F(ws):
    if ws not in _F: _F[ws]=fields(ws)
    return _F[ws]
def fid(ws,name,typ=None):
    l=[k for k,c in F(ws).items() if c['controlName']==name and (typ is None or c['type']==typ)]
    if len(l)!=1: raise SystemExit(f'{len(l)} fields {name!r} on {ws}: {[(k,F(ws)[k]["type"]) for k in l]}')
    return l[0]
def P(t): return dt.datetime.strptime(t[:19],'%Y-%m-%d %H:%M:%S') if t else None
def opt(ws,name):
    c=F(ws)[fid(ws,name)]; return {o['key']:o['value'] for o in c['options']}
