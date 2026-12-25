import subprocess,json,time
B='b4736a7d-3f34-4e3d-9225-30d41327466c'; W='6b200b77050e3b2a11d0d347'; REF='6b200b777b41a95eb722be20'
def upd(v): subprocess.run(['hap','--profile','nocoly','worksheet','record','update',W,B,'--ignore-rules','--fields-json',json.dumps([{'id':REF,'value':v}])],capture_output=True)
def get(): return json.loads(subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','get',W,B],capture_output=True,text=True).stdout)['data'].get('code')
for n,i in(('Bracket',None),('Folding Table','d8530796-35a7-46ac-ab36-397473424ec1'),('Camping Set','2d844edb-07ef-4bae-a329-db7d4f015a87'),('Bench',None)):
    if not i: i=dict(l.split('=') for l in open('/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib/k_ids.txt').read().split())[n]
    upd('T:'+i)
    for _ in range(12):
        time.sleep(3); g=get()
        if not str(g).startswith('T:'): break
    print(n,'->',g)
