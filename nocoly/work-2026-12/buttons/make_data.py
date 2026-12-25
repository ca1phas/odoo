"""buttons.json for the page and the document: every button with its look, its rule, who may press it, and the verdict.   python3 make_data.py"""
import json,glob,re,sys,urllib.request,concurrent.futures as cf; sys.path.insert(0,'.'); import look,groups as g
B=json.load(open('buttons_after.json')); A={x['btnId']:x for x in json.load(open('audit.json'))}; C=json.load(open('cond.json')); O={b['btnId']:b for b in json.load(open('backup/all_before.json'))}; S={}
for f in glob.glob('../dates/btn_seen_?.json'): S.update(json.load(open(f)))
KIND={look.GO:'go',look.OK:'ok',look.TOOL:'tool',look.PLAN:'plan',look.CARE:'care',look.STOP:'stop'}
def hidden(b): return not b.get('isAllView') and not json.loads((b.get('advancedSetting') or {}).get('detailviews') or '[]') and not json.loads((b.get('advancedSetting') or {}).get('listviews') or '[]')
rows=[]; ROLES=sorted({r for x in A.values() for r in x['open']})
for b in B:
    old=O[b['btnId']]; zz=b['name'].startswith('ZZ'); a=A.get(b['btnId']); v='old' if zz or hidden(b) else 'list' if b['name'] in g.LISTONLY.get(b['ws'],[]) else ''
    c=re.sub(r' \(Service\)','',C.get(b['btnId'],'always')).replace('?','Barcode in use') if '? is not 1' in C.get(b['btnId'],'') else re.sub(r' \(Service\)','',C.get(b['btnId'],'always'))
    rows.append(dict(w=b['ws'],n=re.sub(r'^ZZ obsolete – ','',b['name']),k=KIND.get(b['color'],'') if not zz else '',i=b['icon'] if not zz else '',d=(b.get('desc') or '').strip(),c=c,r=[ROLES.index(x) for x in a['open']] if a and v!='old' else [],s=a['see'] if a else 0,v=v,was=[bool(old.get('color')) and old['color']!='transparent',bool(old.get('icon'))]))
crowd=[dict(w=w,max=S[w]['max'],now=json.load(open('before_after.json'))[w][1],top=[x if isinstance(x,str) else [x[0],x[2]] for x in g.G[w]]) for w in g.G]
icons=sorted({r['i'] for r in rows if r['i']}|{'sys_16_2_error_svg','sys_connect_symbol_svg','sys_1_5_create_new_svg'}); svg={}
def get(i): return i,urllib.request.urlopen(f'https://www.nocoly.com/file/mdpub/customIcon/{i[:-4]}.svg',timeout=20).read().decode()
with cf.ThreadPoolExecutor(8) as ex:
    for i,t in ex.map(get,[i for i in icons if i.endswith('_svg')]):
        vb=re.search(r'viewBox="([^"]+)"',t); body=re.sub(r'<\?xml.*?\?>|<!--.*?-->|<!DOCTYPE[^>]*>|<title>.*?</title>|<style.*?</style>','',t,flags=re.S); inner=re.search(r'<svg[^>]*>(.*)</svg>',body,re.S)[1]; inner=re.sub(r'\s(fill|class|id|style|data-[\w-]+)="[^"]*"','',inner); svg[i]=[vb[1] if vb else '0 0 200 200',re.sub(r'\s+',' ',inner).strip()]
json.dump(dict(roles=ROLES,rows=rows,crowd=crowd,icons=svg),open('page/buttons.json','w'),ensure_ascii=False); import collections
print(len(rows),'rows',collections.Counter(r['v'] for r in rows),'icons',len(svg),sum(len(v[1]) for v in svg.values()),'chars; font icons',[i for i in icons if not i.endswith('_svg')]); print('before: no colour',sum(not r['was'][0] for r in rows),'no icon',sum(not r['was'][1] for r in rows)); print([r for r in rows if r['v']=='old'][:7])
