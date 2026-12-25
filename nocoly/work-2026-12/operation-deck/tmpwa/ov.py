# ov.py module:id [module:id…] : an Odoo view or action in a few lines (inherited parts of the named modules are shown after it)
import sys,glob,re
from lxml import etree
R='/home/user/odoo/addons/'
def recs(mod):
    for f in glob.glob(f'{R}{mod}/**/*.xml',recursive=True):
        if '/static/' in f or 'demo' in f: continue
        try: t=etree.parse(f)
        except Exception: continue
        for r in t.iter('record'): yield r
cache={}
def show(e,d=0):
    tag=e.tag
    if not isinstance(tag,str): return
    a=dict(e.attrib)
    if tag=='field':
        if a.get('column_invisible') in ('1','True') or (a.get('invisible')=='1'): return
        s=a.get('name')+(f"|{a['string']}" if a.get('string') else '')+(f" [{a['widget']}]" if a.get('widget') else '')+(' opt:'+a['optional'] if a.get('optional') else '')+(' sum' if a.get('sum') else '')+(' avg' if a.get('avg') else '')
        for k in a:
            if k.startswith('decoration'): s+=f" {k[11:]}({a[k]})"
        if a.get('invisible'): s+=' inv('+a['invisible'][:90]+')'
        if a.get('column_invisible'): s+=' colinv('+a['column_invisible'][:70]+')'
        for k in('type','interval','filter_domain','domain','position'): 
            if a.get(k): s+=f' {k}={a[k][:110]}'
        out.append('  '*d+s)
        for c in e: 
            if c.tag in('list','kanban'): show(c,d+1)
        return
    if tag in('filter','button','page','group','list','kanban','search','form','graph','pivot','calendar','searchpanel','xpath','header','sheet','separator','notebook','widget','setting','div','a') :
        s=tag+' '+' '.join(f'{k}={v[:130]}' for k,v in a.items() if k in('string','name','domain','date','default_period','context','invisible','type','expr','position','default_group_by','editable','date_start','date_stop','color','mode','js_class','statusbar_visible','title') and not (tag in('div','a') and k not in('name','title','string')))+' '+' '.join(f'{k[11:]}({v})' for k,v in a.items() if k.startswith('decoration'))
        if tag not in('div','a') or a.get('name') or a.get('title'): out.append('  '*d+s.strip()); d+=1
    for c in e: show(c,d)
for arg in sys.argv[1:]:
    mod,i=arg.split(':'); ms=[mod]
    for r in cache.setdefault(mod,list(recs(mod))):
        if r.get('id')!=i: continue
        out=[]; m=r.get('model')
        if m=='ir.ui.view':
            for f in r.findall('field'):
                if f.get('name')=='arch':
                    for c in f: show(c)
        else:
            for f in r.findall('field'):
                if f.get('name') in('name','domain','context','view_mode','res_model'): out.append(f"{f.get('name')}: {re.sub(r'\s+',' ',(f.text or f.get('eval') or ''))[:260]}")
                if f.get('name')=='help': out.append('help: '+re.sub(r'\s+',' ',' '.join(f.itertext())).strip()[:420])
        print('###',arg); print('\n'.join(out))
