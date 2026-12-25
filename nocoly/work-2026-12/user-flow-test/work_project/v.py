import json,subprocess,sys
S=json.load(open("work_project/ids.json"))
V=['python3','work_project/verdict.py']
def fi(d): subprocess.run(V+['finding','-'],input=json.dumps(d),text=True,check=True,stdout=subprocess.DEVNULL)
def flow(*a): subprocess.run(V+['flow',*a],check=True)
def notice(t): subprocess.run(V+['notice',t],check=True,stdout=subprocess.DEVNULL)
