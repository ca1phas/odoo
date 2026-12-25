from fixlib import *
TK='6b2b7770bb0a1fd6d9c3d82a'
a=Flow('6b2ac40cf628c04aa3d1ba51','FIN-B9',lane='finance')
try:
    pn=a.id('What their numbers start with'); names=[]
    for rec in ('Record the payments','Record the payments, past a hundred'):
        r=a.d(rec); nm='Draw a ticket for each payment'+(', past a hundred' if 'hundred' in rec else '')
        def cfg(d,r=r):
            d['selectNodeId']=r['selectNodeId']; d['appId']=TK; d['actionId']='1'
            fs=[x for x in (d.get('fields') or []) if x['fieldId']=='6b2b7771bb0a1fd6d9c3d834'] or [{'fieldId':'6b2b7771bb0a1fd6d9c3d834','type':2,'nodeId':'','fieldValueId':''}]
            fs[0]['fieldValue']=f'${pn}-prefix$'; own=[x for x in (d.get('fields') or []) if x['fieldId']=='ownerid']
            for o in own: o['fieldValue']='[]'
            d['fields']=fs+own
        n=a.add(rec,ACTION,nm,cfg,action='1',ws=TK); names.append(nm); x=a.d(nm); print(x['selectNodeId'],[(f['fieldId'][-4:],f['fieldValue']) for f in x['fields']])
    a.publish(names,'Each payment of a run draws a number ticket, so that the count of the next numbers keeps up')
except BaseException as e: print('ERR',repr(e)[:400]); a.drop()
b=Flow('6ac47926a7d6780599905412','FIN-B9',lane='finance'); st='The next number free'
try:
    old=b.code(st)
    new=old.replace("""// Out: number (the one to take)""","""//   when (the time each of those that hold it was last changed)
// One that was changed more than two minutes before this record held the number long before: it does not move on, so it takes no place.
// Out: number (the one to take)""",1).replace("""refs = list(input.refs);
var parts""","""refs = list(input.refs), when = list(input.when);
function at(i) { var t = Date.parse(str(when[i]).replace(' ', 'T').replace(/\\//g, '-')); return isNaN(t) ? 0 : t; }
var mine = 0;
for (var m = 0; m < ids.length; m++) if (str(ids[m]) === self) mine = at(m);
var parts""",1).replace("else if (id && !seen[id] && id < self) place++;","else if (id && !seen[id] && id < self && !(mine && at(i) && mine - at(i) > 120000)) place++;",1)
    assert new.count('mine')>=4 and new.count('input.when')==1 and '//   when' in new
    g=b.id('All that have this number')
    def ch(d): d['code']=new; d['inputDatas']+=[{'name':'when','value':f'${g}-utime$','type':None,'nodeId':''}]
    open('tmp_fin/b9_code.js','w',encoding='utf-8').write(new)
    b.set(st,ch); print(b.d(st)['inputDatas'][-1]); b.publish([st],'An older holder of a number no longer makes the next payment skip one')
except BaseException as e: print('ERR',repr(e)[:400]); b.drop()
