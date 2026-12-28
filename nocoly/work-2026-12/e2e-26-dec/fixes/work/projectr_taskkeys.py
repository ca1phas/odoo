from projectr_lib import *
import collections
t=rows('Tasks'); P,W,K,SOI,WAS='6b201cbbe65be97d24838926','6b2a88484c38d63d3e7f42fc','6b2b2977bb0a1fd6d9c27d4e','6b2b297260452c88e5560594','6b2b297260452c88e5560598'
one=lambda v:(rel(v) or [('','')])[0][0]
c=collections.Counter()
for r in t:
    p=one(r.get(P)); w=r.get(W) or ''; c['project text '+('same' if p==w else 'empty' if not w else 'other')]+=1
    i=one(r.get(SOI)); k=r.get(K) or ''; c['line key '+('none' if not i and not k else 'same' if k==i else 'other: '+k[:40] if i else 'no line but key')]+=1
for k,v in c.most_common(12): say(v,k)
x=next(r for r in t if one(r.get(SOI))); say({'P':x.get(P)[:200],'was':x.get(W),'key':x.get(K),'was line':x.get(WAS)})
o=rows('Order Lines',size=50) if False else None
say('---')
for r in t:
    p=one(r.get(P)); w=r.get(W) or ''
    if p!=w: say(str(r.get('ctime'))[:16],[v for k,v in r.items() if k=='6b201cbb7b41a95eb722c2a9' or False] or '',(rel(r.get(P)) or [('','(no project)')])[0][1][:40],'| was',w[:40],'| line',bool(one(r.get(SOI))), r['rowid'][:8])
