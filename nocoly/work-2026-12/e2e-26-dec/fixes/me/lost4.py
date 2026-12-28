"""LOST-12: the notice about a meeting told the moment it was typed, because it read Due Date before the workflow "A meeting is due when it starts" had set it (26 Dec 2026, lane audit).   python3 fixes/me/lost4.py"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/health','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/me']
from lost1 import *
def when(f):
    n=f.id('The date in words'); d=f.d(n); c=f.code(n); a="output = { text: dmy(meeting ? due : due.slice(0, 10)) || '-' };"; assert c.count(a)==1
    c=c.replace(a,"// A meeting is told by its own start: Due Date is only set to it by another workflow, a moment after the meeting is saved.\nvar whole = String(input.allday === undefined || input.allday === null ? '' : input.allday).trim(); whole = parseFloat(whole) === 1 || whole === 'true';\noutput = { text: (meeting ? (whole ? dmy(meets.slice(0, 10)) + ', all day' : dmy(meets)) : dmy(due.slice(0, 10))) || '-' };")
    t=re.match(r'\$([0-9a-f]{24})-',next(x['value'] for x in d['inputDatas'] if x['name']=='due'))[1]; f.set(n,dict(code=c,inputDatas=d['inputDatas']+[I('allday',V(t,fid('Activities','All Day')))]))
    for x in ({'due':'2026-12-26 19:27','start':'2026-12-28 14:30','kind':'1','allday':'0','doc':'','place':'Room 7','link':''},{'due':'2026-12-30 00:00','start':'2026-12-26 19:27','kind':'0','allday':'0'}):
        f.results(n,x); r=f.results(n,x); say('   ',x['kind'],'->',re.findall(r'"value": "([^"]*)"',json.dumps(r,ensure_ascii=False))[:2])
    return ['The date in words']
for e in ('cc25b','097b2'): go(full(e),'LOST-12',when,'The notice about a meeting tells its own start, not the moment it was typed')
