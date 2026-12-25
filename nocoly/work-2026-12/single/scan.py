import os,re,sys,collections
R=sys.argv[1]; P={
 'email':r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',
 'token/key':r'(?i)(?:pat_[A-Za-z0-9_]{12,}|sk-[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{16,}|eyJ[A-Za-z0-9_-]{24,}|AKIA[0-9A-Z]{16}|md_pss_id[^\n]{0,60}|bearer\s+[A-Za-z0-9._-]{16,})',
 'named secret':r'(?i)(?:app_?key|app_?secret|secret|sign|password|passwd|admin_?pw|superadmin|api_?key|access_?token|client_?secret|authorization)["\']?\s*[:=]\s*["\']?[^\s"\',;)]{6,}',
 'url with login':r'https?://[^\s/"\':@]+:[^\s/"\'@]+@[^\s"\']+',
 'phone':r'(?:\+?60|\b0)1\d[- ]?\d{3,4}[- ]?\d{4}\b',
 'local path':r'[A-Z]:\\\\?Users\\\\?[^\\\s"\']+|/home/[a-z][^/\s"\']+|/Users/[^/\s"\']+'}
def mask(k,s): return s if k in('email','phone','local path') else (s[:26]+'…('+str(len(s))+')')
for d,_,fs in os.walk(R):
    for f in fs:
        p=os.path.join(d,f); rel=os.path.relpath(p,R)
        if rel.endswith(('.mdy','.mdyd')) or 'dist/' in rel or 'package-lock' in rel: continue
        t=open(p,encoding='utf-8',errors='replace').read(); out=[]
        for k,rx in P.items():
            c=collections.Counter(m.group(0) for m in re.finditer(rx,t))
            if c: out.append(k+': '+', '.join(f'{mask(k,x)} x{n}' for x,n in c.most_common(6)))
        if out: print(rel,'|',' || '.join(out))
