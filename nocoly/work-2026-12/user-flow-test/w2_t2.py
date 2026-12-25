exec(open('w2_t.py').read().split("tst('2026-12-25 05:00'); tst(m)")[0])
import glob
b=json.load(open(sorted(glob.glob('fixes/backup/6b2b35e7e4b29d3f7d1587d0.2512405*.json'))[0])); old=b['details'][n]['code']
try: old=base64.b64decode(old).decode()
except Exception: pass
print('OLD code'); 
for k in range(4): tst(m,touch=m,c=old+'\n// t1')
print('NEW code')
for k in range(4): tst(m,c=code+'\n// t2')
print('NEW, old transfer')
for k in range(3): tst('2026-12-25 05:00',c=code+'\n// t3')
