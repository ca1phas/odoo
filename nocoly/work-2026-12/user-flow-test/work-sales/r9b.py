from fixlib import *
f=Flow('6b10d82737de72479dca59bd','MASTER-B9','sales')
try:
    for n in ('Not goods, and still ticked','Unticked, and still tracked'): print(json.dumps(f.d(n).get('conditions'),ensure_ascii=False)[:1500])
finally: f.drop()
