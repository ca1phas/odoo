# prints an Odoo view compactly: python3 -I odoo.py <file> <record id> ...
import sys, xml.etree.ElementTree as ET
f=sys.argv[1]; ids=sys.argv[2:]
r=ET.parse('/home/user/odoo/addons/'+f).getroot()
KEEP=('name','string','domain','optional','widget','invisible','context','date','sum','type','mode','measure','interval','decoration-danger','decoration-muted','column_invisible','placeholder','default_group_by','default_filter')
def show(e,d):
    a=' '.join(f'{k}={v!r}' for k,v in e.attrib.items() if k in KEEP or k in('position','expr','col','ref','model','color','date_start','date_stop'))
    if e.attrib.get('column_invisible') in ('True','1') or (e.tag=='field' and e.attrib.get('invisible') in('1','True')): return
    t=(e.text or '').strip()
    print('  '*d+e.tag,a[:230], (':: '+' '.join(t.split())[:160]) if t else '')
    for c in e:
        if isinstance(c.tag,str): show(c,d+1)
for i in ids:
    for e in r.iter():
        if e.attrib.get('id')==i: print('###',i); show(e,0)
