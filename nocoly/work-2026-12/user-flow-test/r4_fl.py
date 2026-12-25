import subprocess,json
def flows(k='rchive'):
    r=subprocess.run(['hap','--profile','nocoly','workflow','list','-a','6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','-k',k,'--json'],capture_output=True,text=True); d=json.loads(r.stdout)['data']
    return {x['id']:(x['name'],x['createdDate'],x['enabled'],x.get('startAppId'),x.get('triggerId')) for x in d}
if __name__=='__main__':
    for i,x in sorted(flows().items(),key=lambda t:t[1][1])[-6:]: print(i,x)
