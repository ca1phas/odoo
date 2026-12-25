from fixlib import *
NAME='6ac32516896787ba36304a80'
JS="""// The names of the two rules as plain text: HAP hands a number that was looked up over as ["REO/00184"].
function plain(v) {
  var t = String(v === undefined || v === null ? '' : v).trim();
  if (/^\\[/.test(t)) { try { t = [].concat(JSON.parse(t)).map(function (x) { return x && typeof x === 'object' ? x.name || '' : String(x); }).filter(Boolean).join(', '); } catch (e) { t = t.replace(/[\\[\\]"]/g, ''); } }
  return t || 'another rule';
}
output = { say: '%s'.replace('{other}', plain(input.other)).replace('{own}', plain(input.own)) };"""
W=[('6b2da331e4b29d3f7d8fea03','6b2da334fde3866cd881c2d9','6b2da331e4b29d3f7d8fea04',None,'A replenishment rule already exists for this product on this location: {other}. Change that one; the new rule {own} was archived.',False)]
for w,q,t,after,text,screen in W:
    f=Flow(w,'WMSB-B5','purchase')
    try:
        if any(r['name']=='What to say' for r in f.rows): print('is there already'); f.drop(); continue
        k=[r['name'] for r in f.rows].index('One rule is there already'); after=f.rows[k-1]['id']; print('after',f.rows[k-1]['name'])
        c=f.add(after,CODE,'What to say'); f.set(c,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'other','value':f'${q}-{NAME}$'},{'name':'own','value':f'${t}-{NAME}$'}],'code':JS%text}); f.results(c); f._read()
        f.set('One rule is there already',{'sendContent':f'${c}-say$'}); names=['What to say','One rule is there already']
        if screen:
            o=json.load(open('../dates/push.json')); x={**o,'title':'Not unarchived','content':f'${c}-say$'}; p=f.add('One rule is there already',17,'Not unarchived: on the screen'); f.set(p,x); names.append('Not unarchived: on the screen')
        f.show(); f.publish(names,'the notice names the rules as plain text'+('; the reason also appears on the screen' if screen else ''))
    except BaseException as e: print('ERR',repr(e)[:400]); f.drop()
