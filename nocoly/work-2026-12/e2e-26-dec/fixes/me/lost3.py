"""E2E-NEW-B4: the first reminder of a debt is the First Reminder (26 Dec 2026, lane audit).   python3 fixes/me/lost3.py"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/health','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/me']
from lost1 import *
def level(f):
    n=f.id('What the statement says'); c=f.code(n); a="  levels.forEach(function (l) { if (!level || oldest >= l.days) level = l; });\n"; assert c.count(a)==1
    b="  // the second reminder speaks of the first one: a level is only reached when as many reminders about this debt went before it\n  var before = list(input.last).filter(function (d) { var x = dayOf(d); return x !== null && x < now && x >= now - oldest; }).length;\n  levels.forEach(function (l, k) { if (!level || (oldest >= l.days && k <= before)) level = l; });\n"
    f.set(n,dict(code=c.replace(a,b))); base=dict(mode='make',kind='reminder',now='2026-12-26 19:20:00',name='X',disputed='[]',date='["2026-11-06"]',due='["2026-11-06"]',label='["Paper"]',number='["INV/1"]',left='["100"]',leftcur='["100"]',code='["MYR"]',debit='["100"]',credit='["0"]',amtcur='["100"]',lname='["Final Reminder","Second Reminder","First Reminder"]',ldays='["45","30","15"]',ltext='["c","b","a"]')
    for last in ('[]','["2026-11-25"]','["2026-11-25","2026-12-10"]','["2025-01-01"]','["2026-12-26"]'):
        r=f.results(n,dict(base,last=last)); v={x['controlId']:x.get('value') for x in (r.get('data') or r).get('controls') or []}; say('   earlier reminders',last,'-> level',v.get('level'),'| go',v.get('go'),v.get('why'))
    return ['What the statement says']
go(full('9931ed'),'E2E-NEW-B4',level,'The first reminder about a debt is the First Reminder; the second and the last follow one after the other')
