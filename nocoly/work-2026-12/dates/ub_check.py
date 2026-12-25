"""every manufacturing and unbuild order that is done: are the lots its transfers moved named on it?  Read only."""
import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/all_totals.py').read().split("if __name__")[0])
ID={n:k for k,n in W.items()}; UB,MO,ML,TR_,MV=ID['Unbuild Orders'],ID['Manufacturing Orders'],ID['Stock Move Lines'],ID['Transfers'],ID['Stock Moves']
def cid(ws,n): return [k[1] for k,c in F.items() if k[0]==ws and c['controlName']==n][0]
for ws in(UB,MO): print(W[ws],[(c['controlName'],k[1],c['type'],W.get(c.get('dataSource'))) for k,c in F.items() if k[0]==ws and (c['type']==29 or c['controlName'] in('Status','Reference'))])
print('transfers',[(c['controlName'],k[1],W.get(c.get('dataSource'))) for k,c in F.items() if k[0]==TR_ and c['type']==29 and c.get('dataSource') in(UB,MO)],'moves',[(c['controlName'],k[1],W.get(c.get('dataSource'))) for k,c in F.items() if k[0]==MV and c['type']==29 and c.get('dataSource') in(UB,MO)])
print('----'); ln=every(ML); DONE='74349f32-44c3-4958-918a-76e94e66c1de'; LT='6ac327555e337edf2bf1bfaa'; TF='6ac327555e337edf2bf1bfb4'; ST='6ac3239c0e590eb436fe2dec'; byT=collections.defaultdict(set); nm={}
for x in ln.values():
    if DONE in key(x.get(ST)):
        for t in sids(x.get(TF)):
            for l in json.loads(x.get(LT) or '[]') if str(x.get(LT)).startswith('[{') else []: byT[t].add(l['sid']); nm[l['sid']]=l['name']
def look(ws,pairs,ref):
    rows=every(ws); C={n:cid(ws,n) for n in {q for p in pairs for q in p}|{ref,'Status' if ws==UB else ref}}; bad=[]; n=0
    st=[(k[1],c) for k,c in F.items() if k[0]==ws and c['controlName'] in('Status','State')]; op={o['key']:o['value'] for _,c in st for o in c.get('options') or []}
    for i,x in rows.items():
        want=collections.defaultdict(set)
        for tr,field in pairs:
            for t in sids(x.get(C[tr])): want[field]|=byT.get(t,set())
        for field in {f for _,f in pairs}:
            have=x.get(C[field]); h=set(sids(have)) if str(have).startswith('[') else None; w=want[field]
            if not w and not h: continue
            n+=1; cnt=len(h) if h is not None else int(float(have or 0))
            if (h is not None and h!=w and len(h)<20) or cnt!=len(w): bad.append((x.get(C[ref]),op.get((key(x.get(st[0][0])) or [''])[0]) if st else '',field,'named',cnt,'moved',len(w),sorted(nm[q] for q in w)[:3],x['ctime'][5:16]))
    print(W[ws],len(rows),'orders;',n,'lists of lots;',len(bad),'not as moved'); [print('   ',b) for b in bad[:30]]
look(MO,[('Components Transfer','Lots Used'),('Finished Products Transfer','Lots Made'),('By-Products Transfer','Lots Made')],'Reference'); look(UB,[('Product Transfer','Lots Used'),('Components Transfer','Lots Made')],'Reference')
