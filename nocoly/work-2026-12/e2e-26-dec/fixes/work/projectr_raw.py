from projectr_lib import *
def raw(w,name):
    r=fn.get_nodes(s,w); ro=[x for x in fn.summarize_flow_nodes(r,w)['nodes'] if x['name']==name or x['id']==name][0]; d=fn.get_node_detail(s,w,ro['id'],ro['type']); return d.get('data',d)
def pr(d,adv=False):
    say(d['name'],{k:v for k,v in d.items() if k in('appId','appType','actionId','execute','executeType','relation','reportType','nullZero','sorts')},(d.get('numberFieldValue') or {}).get('fieldValue'))
    for g in d.get('filters') or []:
        for a in g['conditions']:
            say(' group')
            for c in a:
                c=dict(c); 
                if not adv: c.pop('advancedSetting',None)
                say('    ',json.dumps({k:v for k,v in c.items() if v not in (None,'',[])},ensure_ascii=False)[:900])
if __name__=='__main__': pr(raw(sys.argv[1],sys.argv[2]))
