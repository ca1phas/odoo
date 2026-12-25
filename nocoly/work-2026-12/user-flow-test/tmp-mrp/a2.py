import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
F=lambda c,dt,ft,vals=None,v='':{'controlId':c,'dataType':dt,'filterType':ft,'spliceType':1,'values':vals or [],'value':v,'dateRange':0,'dateRangeType':0,'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]}
def q(wid,fs): 
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':wid,'viewId':wid,'appId':APP,'pageSize':500,'pageIndex':1,'status':1,'searchType':1,'filterControls':fs}); d=r.get('data',r); return d if isinstance(d,list) else d.get('data',[])
def total(wid,ctrl,fs):
    r=s.api_call('Worksheet','GetFilterRowsReport',{'worksheetId':wid,'viewId':wid,'appId':APP,'filterControls':fs,'columnRpts':[{'controlId':c,'rptType':3} for c in ctrl],'status':1,'searchType':1}); r=r.get('data',r) if isinstance(r,dict) else r
    m={x['controlId']:float(x['value'] or 0) for x in (r if isinstance(r,list) else r.get('columns') or [])}; return [m.get(c,0) for c in ctrl]
SM='6ac3228d6f62fbbb4fe6e613'; N='6b179246050e3b2a11cf36c5'; PT='6aa8ea0c4a22ad87b728cf0b'; PV='6aa90c161204328eb1af1b82'
if __name__=='__main__':
    t=q(PT,[F('6b2bc0cbee32e0febcf2ca44',2,1,['AVCO'])]); print('avco products',len(t)); ok=bad=0
    def one(p):
        out=[]
        for v in q(PV,[F('6aa90c7d4a22ad87b728e9f0',29,24,[p['rowid']])]):
            i=v['rowid']; a=total(SM,['6b1792347b41a95eb7211642','6b17a888e65be97d2481de5c'],[F('6ac327555e337edf2bf1bf62',29,24,[i])]); b=total(N,['6b179250050e3b2a11cf36da'],[F('6b179250050e3b2a11cf36d3',29,24,[i])]); o=total(N,['6b179250050e3b2a11cf36d5'],[F('6b179250050e3b2a11cf36d3',29,24,[i]),F('6b179250050e3b2a11cf36de',2,2,['opening'])])
            out.append((v.get('6aa90cd04720c515252bf923'),float(v.get('6aa90c69f363582dd37a6229') or 0),a[0]+o[0],a[1]+b[0]))
        return out
    with cf.ThreadPoolExecutor(8) as ex: R=[x for l in ex.map(one,t) for x in l]
    for n_,c,qn,v in R:
        if abs(qn)<1e-6 and abs(v)<.006: continue
        if abs(v-qn*c)>0.011*max(1,abs(qn)): bad+=1; print('DIFF',n_,'q',round(qn,3),'value',round(v,2),'cost',c,'q*c',round(qn*c,2))
        else: ok+=1
    print('ok',ok,'bad',bad)
