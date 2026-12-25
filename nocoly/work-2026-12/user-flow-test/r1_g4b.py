from fixlib import *
P='r1_g4.json'; F=json.load(open(P)); L=('SVC-G4','service'); R=F['rel']
q=Sheet('Maintenance Requests',*L)
q.change({F['rev']:{'fieldPermission':'101','alias':'x_maintenance__activities','desc':'What is to be done about it, by whom and when.','strDefault':'000','row':13,'col':0,'size':12,'showControls':['6ab0cfb1e54d2a34fa4e8285','6ab24062bd43f55762227545','6ab0cfb1e54d2a34fa4e8286','6ab0cfb1e54d2a34fa4e8287','6ab0cfb1e54d2a34fa4e8288'],'advancedSetting':{'showtype':'2','allowexport':'0'}}},'the activities of a request, read-only list as on Tasks')
w=Sheet('Activities',*L)
if not [c for c in w.controls if c['controlName']=='Maintenance Request Subject']:
    t={k:v for k,v in w.c('Task Title').items() if k not in('controlId','sourceControl','relationControls')}
    t.update(controlName='Maintenance Request Subject',dataSource=f'${R}$',sourceControlId='6b201b64a62994a5e39a450d',alias='x_activities__maintenance_request_subject')
    w.add([t],'hidden subject of the request, read by Document')
lk=w.c('Maintenance Request Subject')['controlId']; F['lk']=lk; json.dump(F,open(P,'w'))
def fx(new_inner):
    def g(c):
        d=json.loads(c['dataSource']); e=d['expression']; assert R not in e
        j='IF(AND(ISBLANK($6b2abf9c3c113f17705f9eed$),ISBLANK($6b2b172d3c113f17705fb52b$)),'; assert e.count(j)==1
        i=e.index(j)+len(j); depth=0; k=i; inq=False
        while True:
            ch=e[k]
            if ch=='"': inq=not inq
            elif not inq:
                if ch=='(': depth+=1
                elif ch==')': depth-=1
                elif ch==',' and depth==0: break
            k+=1
        old=e[i:k]; d['expression']=e[:i]+f'IF(AND(ISBLANK(${R}$),ISBLANK(${lk}$)),{old},{new_inner})'+e[k:]; c['dataSource']=json.dumps(d,ensure_ascii=False); print(old,'->',d['expression'][i-10:i+260])
    return g
if R not in w.c('Document')['dataSource']:
    w.change({'Document':fx(f'CONCAT("Maintenance Request ",IF(ISBLANK(${lk}$),${R}$,${lk}$))'),'Kind':fx('"Maintenance Request"')},'Document and Kind know the maintenance request')
if not [r for r in w.rules() if r['name']=='About: Maintenance Request']:
    r=copy.deepcopy(w.rule('About: Task')); r.pop('ruleId'); r['name']='About: Maintenance Request'
    j=json.dumps(r).replace('0ca92c24-217b-58bb-b103-02730686b8be',F['key']).replace('6b2b0a8060452c88e555c45b',R); w.save_rule(json.loads(j),'shows Maintenance Request when chosen in About')
r=w.rule('About: chosen')
if R not in json.dumps(r):
    g=copy.deepcopy(r['filters'][-1]); g=json.loads(json.dumps(g).replace('6b2abf9c3c113f17705f9eed',R)); r['filters'].append(g); w.save_rule(r,'About hides once the request is chosen')
a=Sheet('Activity Types',*L)
if not any(o['value']=='Maintenance Request' for o in a.c('Model')['options']):
    a.change({'Model':lambda c:c['options'].append({**c['options'][-1],'key':F['key'],'value':'Maintenance Request','index':len(c['options'])+1})},'an activity type can be for maintenance requests')
