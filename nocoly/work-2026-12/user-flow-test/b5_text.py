from fixlib import *
NAME='6ac32516896787ba36304a80'
JS="""// The names of the two rules as plain text: HAP hands a number that was looked up over as ["REO/00184"].
function plain(v) {
  var t = String(v === undefined || v === null ? '' : v).trim();
  if (/^\\[/.test(t)) { try { t = [].concat(JSON.parse(t)).map(function (x) { return x && typeof x === 'object' ? x.name || '' : String(x); }).filter(Boolean).join(', '); } catch (e) { t = t.replace(/[\\[\\]"]/g, ''); } }
  return t || 'another rule';
}
output = { say: '%s'.replace('{other}', plain(input.other)).replace('{own}', plain(input.own)) };"""
W=[('6b2bcf70f628c04aa3ab6b4d','6b2dee71f628c04aa3c803f3','6b2bcf70f628c04aa3ab6b4e','Yes','A replenishment rule already exists for this product on this location: {other}. Archive that one first; {own} stays archived.',True),
   ('6b2dfd3cbecccd95cfac549f','6b2dfd40becccd95cfac54d3','6b2dfd3cbecccd95cfac54a0','Archive the changed rule','A replenishment rule already exists for this product on this location: {other}. Change that one; the rule {own} was archived when its location changed.',False)]
for w,q,t,after,text,screen in W:
    f=Flow(w,'WMSB-B5','purchase')
    try:
        if any(r['name']=='What to say' for r in f.rows): print('is there already'); f.drop(); continue
        c=f.add(after,CODE,'What to say'); f.set(c,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'other','value':f'${q}-{NAME}$'},{'name':'own','value':f'${t}-{NAME}$'}],'code':JS%text}); f.results(c); f._read()
        f.set('One rule is there already',{'sendContent':f'${c}-say$'}); names=['What to say','One rule is there already']
        if screen:
            o=json.load(open('../dates/push.json')); x={**o,'title':'Not unarchived','content':f'${c}-say$'}; p=f.add('One rule is there already',17,'Not unarchived: on the screen'); f.set(p,x); names.append('Not unarchived: on the screen')
        f.show(); f.publish(names,'the notice names the rules as plain text'+('; the reason also appears on the screen' if screen else ''))
    except BaseException as e: print('ERR',repr(e)[:400]); f.drop()
