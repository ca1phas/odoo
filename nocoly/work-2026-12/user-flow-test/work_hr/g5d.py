import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import chart
C='6b2aa574edbe0c4353941bcf'; W='6b2aa3d14c38d63d3e7f48a8'; P='6b2aa571880b6e1f7f905ed5'
g=lambda: (lambda c:c.get('data',c))(chart.get_chart(s,C,page_id=P))
c=g(); chart.update_chart(s,report_id=C,app_id=W,worksheet_id=W,owner_app_id=APP,extra={'displaySetup':{**c['displaySetup'],**json.loads(sys.argv[1])}}); d=g()['displaySetup']; print({k:d[k] for k in('showNumber','showPileTotal','hideOverlapText','isPile')})
