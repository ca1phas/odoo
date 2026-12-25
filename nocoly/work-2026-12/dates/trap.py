"""Where can the same loss happen?  A value comes down from a parent through a stored look-up to its lines; the lines go up into totals of different records (R1), and share another record that also has a total on it (directly, or one level above R1).  Read only."""
import json,re,collections; src=open('/tmp/claude-0/s/904649822862/scratchpad/dates/levels.py').read().split("print(len([1 for c")[0]; exec(src)
def reads(ws,c,deep=0):
    """all fields of the same sheet this field hangs on, itself included"""
    out={c['controlId']}
    if deep>6: return out
    if c['type'] in(31,53,32):
        for x in set(IDS.findall(json.dumps(c.get('dataSource') or '')+json.dumps((c.get('advancedSetting') or {}).get('defaultfunc') or ''))):
            if (ws,x) in F and x not in out: out|=reads(ws,F[(ws,x)],deep+1)
    return out
TOT=collections.defaultdict(list)     # child sheet -> totals on it: (parent sheet, total, relation on the parent, fields of the child it hangs on)
for (ws,cid),c in F.items():
    if c['type']!=37: continue
    r=rel(ws,c); w=r and r.get('dataSource')
    if not w: continue
    on=set(); s=F.get((w,c.get('sourceControlId')))
    if s: on|=reads(w,s)
    for g in json.loads((c.get('advancedSetting') or {}).get('filters') or '[]'):
        for y in (g.get('groupFilters') or [g]):
            f=F.get((w,y.get('controlId'))); 
            if f: on|=reads(w,f)
    TOT[w].append((ws,cid,r['controlId'],on))
for w,l in sorted(TOT.items(),key=lambda x:W.get(x[0]) or ''):
    looks=[k[1] for k in F if k[0]==w and F[k]['type']==30 and (F[k].get('strDefault') or '00')[0]!='1']
    for lk in looks:
        hit=[t for t in l if lk in t[3]]; rels={(t[0],t[2]) for t in hit}
        up=(F[(w,lk)].get('dataSource') or '').strip('$'); src=F.get((F.get((w,up),{}).get('dataSource'),F[(w,lk)].get('sourceControlId')),{})
        # totals one level above
        second=[(W[a],F[(a,b)]['controlName']) for ws2,cid2,r2,on2 in hit for a,b,rr,on3 in TOT.get(ws2,[]) if cid2 in on3]
        if len(rels)>1 or second: print(f"{W[w]} › {F[(w,lk)]['controlName']} (from {F.get((w,up),{}).get('controlName')} › {src.get('controlName')}) feeds:",' | '.join(sorted({f"{W[t[0]]}.{F[(t[0],t[1])]['controlName']}" for t in hit})),('|| above: '+' | '.join(sorted({f'{a}.{b}' for a,b in second}))) if second else '')
