# compact description of worksheets of the snapshot: python3 ws.py "Projects" "Tasks" [--views] [--desc]
import json, sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
menu={m['name']:m['id'] for m in json.load(open(S+'menu.json')) if m['type']==0}; byid={v:k for k,v in menu.items()}
T={1:'txt',2:'text',3:'phone',4:'tel',5:'mail',6:'num',7:'cert',8:'money',9:'radio',10:'multi',11:'drop',14:'file',15:'date',16:'datetime',19:'area',22:'DIV',24:'area',25:'cap',26:'user',27:'dept',28:'star',29:'rel',30:'look',31:'form',32:'concat',33:'auto',34:'SUBT',36:'bool',37:'roll',38:'fdate',40:'place',41:'rich',42:'sign',43:'ocr',45:'embed',46:'time',47:'barcode',48:'role',49:'search',50:'cascade',51:'query',52:'TAB',53:'func',54:'cust',10010:'NOTE'}
args=[a for a in sys.argv[1:] if not a.startswith('--')]; views='--views' in sys.argv; desc='--desc' in sys.argv; nofields='--nofields' in sys.argv
for n in args:
    if n not in menu: print('!! no worksheet', n, [x for x in menu if n.lower()[:5] in x.lower()]); continue
    d=json.load(open(S+'ws/'+menu[n]+'.json')); cs=d['info']['template']['controls']; by={c['controlId']:c for c in cs}
    print('=====',n,menu[n],'rows?',len(cs),'fields; entity',d['info'].get('entityName'),'allowAdd',d['info'].get('allowAdd'))
    if not nofields:
        tabs={c['controlId']:c['controlName'] for c in cs if c['type']==52}
        lst=sorted(cs,key=lambda c:(c.get('sectionId') or '',c['row'],c['col'])); out=[]; last=None
        for c in lst:
            if c['controlId'] in ('rowid','ownerid','caid','ctime','utime','uaid','daid','wfstatus','wfname','wfcuaids','wfcaid','wfctime','wfrtime','wfcotime','wfdtime','wfftime','autoid') : 
                continue
            if c['controlName'].startswith('ZZ obsolete'): continue
            sec=c.get('sectionId') or ''
            if sec!=last: out.append('\n  ['+tabs.get(sec,sec or 'top')+']'); last=sec
            t=T.get(c['type'],str(c['type'])); s=c['controlName']+'('+t
            if c['type']==30: s+='<'+str(T.get(c.get('sourceControlType') or 0,'?'))+' of '+(by.get(str(c.get('dataSource') or '').strip('$'),{}).get('controlName') or '?')
            if c['type'] in (29,34,51): s+=('s' if (c['type']!=29 or c.get('enumDefault')==2) else '')+'>'+byid.get(c.get('dataSource'),'?')
            if c['type'] in (31,37,53,38): s+=':'+str(T.get(c.get('enumDefault2'),c.get('enumDefault2')))
            o=[x['value'] for x in (c.get('options') or []) if not x.get('isDeleted')]
            if o: s+=' {'+'/'.join(o[:14])+'}'
            fp=c.get('fieldPermission') or '111'
            s+=')'+('' if fp=='111' else '~hid' if fp[0]=='0' else '~ro' if fp[1]=='0' else '~nocreate')+('*' if c.get('required') else '')+('#TITLE' if c.get('attribute')==1 else '')
            if desc and c.get('desc'): s+=' «'+c['desc'][:80]+'»'
            out.append(s)
        print(' · '.join(out))
    if views:
        for v in d['info'].get('views') or d.get('views') or []:
            cols=v.get('displayControls') if v.get('customDisplay') and v.get('displayControls') else (v.get('showControls') or [])
            f=[]
            def walk(l):
                for x in l or []:
                    if x.get('isGroup') or x.get('groupFilters'): f.append('('); walk(x.get('groupFilters')); f.append(')')
                    else:
                        c=by.get(x.get('controlId')); vals=x.get('values') or [x.get('value')]; op=(c or {}).get('options') or []
                        vals=[next((o['value'] for o in op if o['key']==y),y) for y in vals]; f.append(f"{(c or {}).get('controlName',x.get('controlId'))}:{x.get('filterType')}:{','.join(str(y)[:20] for y in vals if y)}{'|' if x.get('spliceType')==2 else ''}")
            walk(v.get('filters')); vc=by.get(v.get('viewControl') or '',{}).get('controlName')
            print('  VIEW',v['name'],'type',v['viewType'],'by',vc,'| cols:',', '.join(by.get(i,{}).get('controlName',i) for i in cols[:16]),'| filter:',' '.join(f)[:300])
    print('  BTNS',' | '.join(b['name'] for b in d.get('btns') or []))
