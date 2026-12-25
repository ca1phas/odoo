import sys,zipfile,re
z=zipfile.ZipFile(sys.argv[1]); print(z.namelist()[:12])
for n in z.namelist():
    if re.match(r'word/(document|header\d*|footer\d*)\.xml',n):
        x=z.read(n).decode('utf8','replace'); x=re.sub(r'</w:p>','\n',x); x=re.sub(r'<w:tab[^>]*/>','\t',x); t=re.sub(r'<[^>]+>','',x)
        print('--',n); print('\n'.join(l for l in t.split('\n') if l.strip())[:1800])
