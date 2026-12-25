import subprocess,json,sys
B={'14dfde72-817c-4549-8e5f-b26b3a63f6d5':['582567cf-de8a-4188-9376-0b78786b1f6f','a123170d-14f4-48d5-94a6-6fe8a9f4ee5c'],'b4736a7d-3f34-4e3d-9225-30d41327466c':['42a78e6a-821e-49be-bae2-5bb581bcd39a','05d91e37-ee12-488f-885a-0492473e0220'],'8ee9ab7a-30ad-4396-ba03-13a64ce86132':['fcedcc2f-63f3-486c-a17c-b5173b503e81','9d40cc72-2670-4a19-9e54-9b160af1eba4'],'91ea511a-e4a8-4423-9bd4-00e5118975d0':['afca14b5-6387-458f-b4e8-f603a279a0f1','48769a10-8ca7-4a2e-b949-26ce615cb7f4'],'7932f133-2d9a-428e-add2-51b1b5098062':['577b63c3-89cd-43e9-b2ba-13c534d86f5b','0957aade-834e-4f04-a679-8223762e5031']}
W='6b200b8a6833155b66a63a1a'
def get(l):
    r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','get',W,l],capture_output=True,text=True); d=json.loads(r.stdout)['data']; return d.get('x_bom__bill_type'),[x.get('sid') for x in d.get('bom_id') or []],d.get('product_qty')
for b,ls in list(B.items())[:int(sys.argv[1])]:
    for l in ls:
        a=get(l)
        if a[1]!=[b]: print('not on that bill',l,a); continue
        if a[0]: print('filled',l,a[0] if isinstance(a[0],str) else 'yes'); continue
        r=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',W,l,'--fields-json',json.dumps([{'id':'6b200b8a050e3b2a11d0d37e','value':[b]}]),'--ignore-rules'],capture_output=True,text=True)
        print(l,r.returncode,r.stderr[-200:],get(l))
