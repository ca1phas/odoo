exec(open('r6_c1.py').read().split("fid=str(")[0])
rid='6b2e3110edbe0c4353a97285'; c='6b1520c66833155b66a413e8'; e='6b1520c66833155b66a413e7'; C=f'${c}$'; D=f'${e}$'; import itertools
for ds in(f'SUM({C}-{D})',f'cSUM({C})-cSUM({D})',f'${c}-1$-${e}-1$',f'${c}-SUM$-${e}-SUM$',f'${c}-sum$-${e}-sum$',f'{C}'):
 for ct in(10000001,31):
  fid=str(uuid.uuid4()); fc={'controlId':fid,'controlName':'Billed','controlType':ct,'type':ct,'dataSource':ds,'dot':2,'enumDefault':1}
  b=body(d,('VB','VC','PR'),'Billed',{**d['yaxisList'][0],'controlId':fid,'controlName':'Billed','controlType':ct,'dataSource':ds,'rename':'Billed','normType':1}); b['formulas']=[fc]
  try:
    ch.save_chart(s,report_id=rid,app_id=JI,name='TEST UAT FIN billed',report_type=1,extra=b,worksheet_id=JI,owner_app_id=APP)
    o=s.report_call('report/getData',{'reportId':rid,'version':'6.5','reload':True}); print('OK',ds.replace(c,'C').replace(e,'D'),ct,[(v['x'],v['v']) for m in o['map'] for v in m['value']])
  except Exception as x: print('no',ds.replace(c,'C').replace(e,'D'),ct,str(x)[36:90])
