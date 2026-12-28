"""my own packages: an empty outer package goes into a third one, no run may fail and nothing gets a place"""
from projectr_try import *
q=json.load(open('state/E2E-WMS-11.json'))['runs']['2']; y=q['outer']; PK='Packages'; t=f"{now():%Y-%m-%d %H:%M:%S}"
z=mk(PK,{'Package Type':q['pallet']}); time.sleep(6); say('third',get(PK,z,['Package Reference','Location','Container']))
put(PK,y,{'Container':z}); time.sleep(20)
for r in (y,z): say(get(PK,r,['Package Reference','Container','Location','Quantity in Package','Package Operation','Full Package Name (Service)']))
r=subprocess.run(['./hist.py','--since',t,'--wf','6b2e77b0e4b29d3f7dfd39ac,6b0f0799cfa34af4ca2de803','--status','all'],capture_output=True,text=True).stdout; say('\n'.join(x[:150] for x in r.split('\n')[-7:]))
