"""How far the goal of 28 December is: flows whose last two repeats had every step right.   python3 steady/progress.py [module]"""
import json,glob,os,collections,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M='crm sales pos purchase wms mrp service finance hr project master extra'.split()
def table(only=None):
    out={}
    for k in only or M:
        F={f['id']:len(f['steps']) for f in json.load(open(f'{R}/flows/{k}.json'))['flows']}; G=collections.defaultdict(dict)
        for q in glob.glob(f'{R}/rounds/*/{k}.jsonl'):
            r=os.path.basename(os.path.dirname(q))
            for l in open(q):
                try: x=json.loads(l)
                except Exception: continue
                G[(x['flow'],r,x['run'])][x['no']]=x
        T=collections.defaultdict(list)
        for (f,r,n),S in G.items():
            if f not in F: continue
            bad=[no for no,x in S.items() if x['result']!='pass']; at=max(x['at'] for x in S.values())
            if not bad and len(S)<F[f]: continue                      # still running, or cut off without a fault
            T[f].append((at,r,n,not bad))
        c=collections.Counter(); names=collections.defaultdict(list)
        for f in F:
            v=sorted(T.get(f,[])); w='never' if not v else 'steady' if len(v)>1 and v[-1][3] and v[-2][3] else 'once' if v[-1][3] else 'wrong'
            c[w]+=1; names[w].append(f)
        out[k]=(len(F),c,names)
    return out
if __name__=='__main__' and sys.argv[1:2]==['--is']:                      # progress.py --is <module> <flow>  ->  steady, once, wrong, never
    print(next((w for w,v in table([sys.argv[2]])[sys.argv[2]][2].items() if sys.argv[3] in v),'unknown')); sys.exit()
if __name__=='__main__':
    t=table(); s=collections.Counter(); n=0
    for k,(a,c,names) in t.items():
        n+=a; s.update(c); print('%-9s %3d | last two repeats right %3d | only the last one %2d | last one had a wrong step %2d | never repeated %2d'%(k,a,c['steady'],c['once'],c['wrong'],c['never']))
    print('ALL       %3d | %d | %d | %d | %d'%(n,s['steady'],s['once'],s['wrong'],s['never']))
    if len(sys.argv)>1: print(dict(t[sys.argv[1]][2]))
