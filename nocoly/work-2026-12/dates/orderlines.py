"""order lines and purchase lines: what their invoice lines say against the totals stored on them.  Read only."""
import sys; sys.argv=['x','none']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.py').read().split("tot=0")[0])
ID={n:k for k,n in W.items()}; IL=ID['Invoice Lines']; il=every(IL)
for sheet in('Order Lines','Purchase Order Lines'):
    ws=ID[sheet]; X=Sheet(sheet,'LOOK','dates'); rows=every(ws); totals=[c for c in X.controls if c['type']==37 and F.get((ws,(c.get('dataSource') or '').strip('$')),{}).get('dataSource')==IL]; R_=sorted({c['dataSource'].strip('$') for c in totals}); print(sheet,[(c['controlName'],F[(IL,c['sourceControlId'])]['controlName'] if (IL,c['sourceControlId']) in F else c['sourceControlId'],[(F.get((IL,y['controlId']),{}).get('controlName'),y['filterType'],y.get('values')) for g in json.loads(c['advancedSetting'].get('filters') or '[]') for y in (g.get('groupFilters') or [g])]) for c in totals])
    kids={}
    def get(a):
        i,r=a
        for k in range(4):
            try: q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':ws,'rowId':i,'controlId':r,'appId':APP,'pageIndex':1,'pageSize':100,'getType':7}); d=q.get('data',q); return a,[x['rowid'] for x in ((d.get('data') if isinstance(d,dict) else d) or [])]
            except Exception as e: time.sleep(1+k)
        return a,None
    need=[(i,r) for i,x in rows.items() for r in R_ if str(x.get(r) or '0') not in('0','','[]')]
    with cf.ThreadPoolExecutor(8) as ex: kids=dict(ex.map(get,need))
    for c in totals:
        f=json.loads(c['advancedSetting'].get('filters') or '[]'); r=c['dataSource'].strip('$'); bad=[]
        for i,x in rows.items():
            l=[il[k] for k in kids.get((i,r)) or [] if k in il and passes(il[k],IL,f)]; v=len(l) if c['enumDefault']==6 else sum(num(y.get(c['sourceControlId'])) for y in l); h=num(x.get(c['controlId']))
            if abs(v-h)>.011: bad.append((x.get('rowid')[:8],h,round(v,3),x['ctime'][5:16],x['utime'][5:16]))
        print('  ','OK   ' if not bad else 'WRONG',c['controlName'],'|',len(need),'with invoice lines |',len(bad),bad[:8])
