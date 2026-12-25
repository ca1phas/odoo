exec(open('r6_c1.py').read().split("fid=str(")[0])
rid='6b2e3110edbe0c4353a97285'; C='$6b1520c66833155b66a413e8$'; D='$6b1520c66833155b66a413e7$'
for ds,ct,nt in((f'{C}-{D}',31,1),(f'cSUM({C})-cSUM({D})',31,1),(f'SUM({C},{D})',31,1),(f'{C}-{D}',31,5),(f'cSUM({C},-{D})',31,1)):
  fid=str(uuid.uuid4()); fc={'controlId':fid,'controlName':'Billed','controlType':ct,'dataSource':ds,'dot':2}
  b=body(d,('VB','VC','PR'),'Billed',{**d['yaxisList'][0],**fc,'rename':'Billed','normType':nt}); b['formulas']=[{**fc,'type':ct}]
  ch.save_chart(s,report_id=rid,app_id=JI,name='TEST UAT FIN billed',report_type=1,extra=b,worksheet_id=JI,owner_app_id=APP)
  try:
    o=s.report_call('report/getData',{'reportId':rid,'version':'6.5','reload':True}); print('OK',ds[:20],ct,nt,[(m['key'],[(v['x'],v['v']) for v in m['value']]) for m in o['map']])
  except Exception as e: print('no',ds[:30],ct,nt,str(e)[:60])
