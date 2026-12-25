exec(open('r2_b6.py').read().split("S,U=")[0])
if not [c for c in w.controls if c['controlName']=='Type Default Note (Service)']:
    w.add([look('Type Default Note (Service)','Default Note','x_type_default_note',30)],'the note of the chosen type, read by the default of Notes')
n=w.c('Type Default Note (Service)'); print(n['controlId'],n['sourceControlType'],n['fieldPermission'])
e=("var h=String($%s$||'');"
 "return h.replace(/<br\\s*\\/?>|<\\/(p|div|li|h[1-6])>/gi,'\\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'\"').replace(/&#39;/g,\"'\").replace(/&amp;/g,'&').replace(/\\n{3,}/g,'\\n\\n').trim();")%n['controlId']
print(e)
w.change({'Notes':{'advancedSetting':{'defsource':'','defaulttype':'1','defaultfunc':json.dumps({'type':'javascript','expression':e,'status':1})}}},'the note of the type comes as plain text')
