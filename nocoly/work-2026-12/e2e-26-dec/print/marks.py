#!/usr/bin/env python3
"""A redesigned template must hold exactly the same marks (#{…}) as the live one, each as often, and each inside one run of text.
   ./marks.py            compares print/new/*.docx with print/old/*.docx     exit 1 when anything differs"""
import collections,glob,os,re,sys,zipfile
H=os.path.dirname(os.path.abspath(__file__)); bad=0
def marks(f):
    z=zipfile.ZipFile(f); c=collections.Counter(); split=0; per={}
    for n in z.namelist():
        if re.match(r'word/(document|header\d*|footer\d*|footnotes)\.xml$',n):
            x=z.read(n).decode('utf-8'); 
            for p in re.findall(r'<w:p[ >].*?</w:p>',x,flags=re.S):
                runs=[''.join(re.findall(r'<w:t(?: [^>]*)?>(.*?)</w:t>',r,flags=re.S)) for r in re.findall(r'<w:r[ >].*?</w:r>',p,flags=re.S)]; t=''.join(runs); k=re.findall(r'#\{[^}]*\}|#\[\w+\]\{[^}]*\}|\{\{[^}]*\}\}|\$\[[^\]]*\]\$',t); c.update(k); split+=len(k)-sum(len(re.findall(r'#\{[^}]*\}|#\[\w+\]\{[^}]*\}|\{\{[^}]*\}\}|\$\[[^\]]*\]\$',r)) for r in runs)
    return c,split
for f in sorted(glob.glob(f'{H}/new/*.docx')):
    i=os.path.basename(f); a,sa=marks(f'{H}/old/{i}'); b,sb=marks(f)
    if a!=b or sb>sa: bad+=1; print('DIFFERENT',i,'| missing',list((a-b).elements())[:8],'| new',list((b-a).elements())[:8],'| marks broken over runs',sb,'before',sa)
print(len(glob.glob(f'{H}/new/*.docx')),'compared,',bad,'differ'); sys.exit(bool(bad))
