"""Which order lines did the faulty filters touch (28 Dec, 11:11:28 to 11:15), and did a price, discount or tax change?   harm.py list | check"""
from log import *
W0,W1='2026-12-28 11:11:25','2026-12-28 11:15:10'; P='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/harm_lines.json'
def alllines():
    out=[]; p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':LINES,'viewId':LINES,'appId':APP,'pageIndex':p,'pageSize':1000,'status':1,'filterControls':[],'sortControls':[{'controlId':'utime','isAsc':False,'datatype':16}],'notGetTotal':True}); r=r.get('data',r); r=r if isinstance(r,list) else r.get('data')
        out+=r; p+=1
        if len(r)<1000: return out
if sys.argv[1]=='list':
    L=alllines(); tok=fid(LINES,'Position token',2); rt=fid(LINES,'Reprice token',2); o='6ab0c740e43d174ab37535b1'
    print('order lines in all',len(L)); hit=[x for x in L if x['utime']>=W0]; print('changed since 11:11:25',len(hit),'| utime range',min(x['utime'] for x in hit),max(x['utime'] for x in hit))
    json.dump([[x['rowid'],x['utime'],x['ctime']] for x in L],open(P,'w'))
if sys.argv[1]=='check':
    L=json.load(open(P)); hit=[x for x in L if x[1]>=W0 and x[2]<'2026-12-28 11:11:00']; print('older lines changed since',len(hit))
    WATCH=('Unit Price','Discount','Taxes','Computed price','Price rule','Priced list (Service)','Priced token','Priced key','Discount seen (Service)','Combo price','Reprice token','Position token','Taxes key','Tax groups')
    def one(x):
        for k in range(4):
            try:
                d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':LINES,'rowId':x[0],'pageIndex':1,'pageSize':40,'objectType':2}); d=d.get('data',d); break
            except Exception as e: time.sleep(1); d={}
        o=[]
        for g in d.get('logs') or []:
            c=g.get('operatContent') or g; t=c.get('createTime') or ''
            if t<W0: continue
            who=re.sub('<[^>]+>','',(g.get('opeartorInfo') or {}).get('fullname',''))
            for e in c.get('logData') or []:
                if e['name'] in WATCH: o.append([t,who,e['name'],str(e.get('oldText') or e.get('oldValue') or ''),str(e.get('newText') or e.get('newValue') or ''),str(e.get('oldValue') or ''),str(e.get('newValue') or ''),e.get('id')])
        return x[0],o
    with cf.ThreadPoolExecutor(12) as ex: R=dict(ex.map(one,hit))
    json.dump(R,open(P.replace('lines','logs'),'w'),ensure_ascii=False)
    import collections
    print('by field:',collections.Counter(e[2] for o in R.values() for e in o))
    def differs(e):
        if e[2]=='Taxes':
            i=lambda v: sorted(re.findall(r'"(?:rowid|rowId|sid)":\s*"([0-9a-f-]{36})"',v)); return i(e[3] or e[5])!=i(e[4] or e[6])
        try: return abs(float(e[3] or 0)-float(e[4] or 0))>.0049
        except ValueError: return e[3]!=e[4]
    ch={r:[e for e in o if e[2] in ('Unit Price','Discount','Taxes') and differs(e)] for r,o in R.items()}; ch={r:o for r,o in ch.items() if o}
    print('lines with a changed price, discount or tax:',len(ch)); 
    for r,o in list(ch.items())[:12]: print(r,[(e[0][11:],e[1][:20],e[2],e[3][:20],e[4][:20]) for e in o])
