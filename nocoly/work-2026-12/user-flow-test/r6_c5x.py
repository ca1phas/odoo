exec(open('r6_c4x.py').read().split("if __name__")[0])
o=json.load(open('fixes/backup/chart.6b2af4661e8c1bff625c0453.json'))
for t in('VB','PR','VC'):
  x=new(o,(t,),PLAN[1][3]); ch.save_chart(s,report_id='6b2e3110edbe0c4353a97285',app_id=JI,name='TEST UAT FIN billed',report_type=1,extra=x,worksheet_id=JI,owner_app_id=APP); print(t,data(get('6b2e3110edbe0c4353a97285')))
