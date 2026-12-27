"""E2E-NEW-B16: a refused request says what is wrong with its allocation.   python3 fixes/work/projectr_b16.py try | set"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from fixlib import *
WF='6b2032949f49f7a967ff32db'; NAME='Why no allocation takes it'
CODE_="""// Why no allocation takes this request. Odoo 19.0: hr_holidays/models/hr_leave.py _check_validity has the two sentences; which days are not covered is added here.
// In: name (the employee), type (the time off type), byday ('day:hours, ...', its working days, day 1 is 1 January 2000), first, last (its first and last day), starts, ends (first and last
//     days of the allocations that are valid on some of its days; no last day: 0 or empty), unit. Out: why (Refused because), tell (the notice).
function cells(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
function one(v) { var c = cells(v)[0]; return c === undefined || c === null ? '' : String(c.name || c).trim(); }
function num(v) { return Number(String(v === undefined || v === null ? '' : v).replace(/,/g, '')) || 0; }
function said(n) { var d = new Date(Date.UTC(1999, 11, 31) + n * 86400000); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }
var name = one(input.name) || 'The employee', type = one(input.type), from = cells(input.starts), to = cells(input.ends), days = [], i;
one(input.byday).split(',').forEach(function (p) { if (/^\\s*\\d+:/.test(p)) days.push(Number(p.split(':')[0])); });
if (!days.length) for (i = num(one(input.first)); i > 0 && i <= num(one(input.last)) && days.length < 400; i++) days.push(i);
var valid = from.map(function (x, k) { return { from: num(x), to: num(to[k]) || 999999 }; });
var open = days.filter(function (d) { return !valid.some(function (a) { return a.from <= d && d <= a.to; }); });
if (!valid.length || open.length === days.length) {
  output = { why: 'You do not have any allocation for this time off type.\\nPlease request an allocation before submitting your time off request.',
             tell: 'Time off of ' + name + ' was refused: there is no allocation for ' + type + '. Please request an allocation before submitting your time off request.' };
} else {
  var spans = [], was = -2;                                 // the days without an allocation, one span for days that follow each other in the request
  days.forEach(function (d, k) { if (open.indexOf(d) < 0) return; if (k === was + 1) spans[spans.length - 1][1] = d; else spans.push([d, d]); was = k; });
  var when = spans.map(function (x) { return x[0] === x[1] ? 'on ' + said(x[0]) : 'from ' + said(x[0]) + ' to ' + said(x[1]); }).join(' and '), more = !open.length ? 'The allocations that are valid on these days do not have enough ' + (/^hours$/i.test(one(input.unit)) ? 'hours' : 'days') + ' left.'
    : 'No allocation is valid ' + when + '.';
  var text = name + ' does not have a valid allocation for the leave type ' + type + ' to cover that request.\\n' + more;
  output = { why: text, tell: 'Time off refused: ' + text };
}
"""
if __name__=='__main__':
    if 'try' in sys.argv:
        open(f'{FIX}/work/projectr_b16_try.js','w').write('''const cases=[
 ['one allocation until 31/12/2026, asks 30/12 to 04/01',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9863:8,9866:8',first:9861,last:9866,starts:'["9500"]',ends:'["9862"]',unit:'Day'}],
 ['only one day open',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9866:8',starts:'["9500"]',ends:'["9862"]',unit:'Day'}],
 ['none at all',{name:'Ali',type:'Annual Leave',byday:'9861:8',starts:'[]',ends:'[]',unit:'Day'}],
 ['none, empty inputs',{name:'Ali',type:'Annual Leave',byday:'',first:'9861',last:'9862',starts:'',ends:'',unit:'Day'}],
 ['two gaps',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9866:8,9867:8,9868:8',starts:'["9500","9867"]',ends:'["9861","9867"]',unit:'Day'}],
 ['all days valid, too few left',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9866:8',starts:'["9500","9863"]',ends:'["9862","0"]',unit:'Hours'}]];
const code=require('fs').readFileSync(0,'utf8'); for(const [n,i] of cases){ const o=new Function('input','var output;'+code+';return output;')(i); console.log('-',n,'\\n   ',JSON.stringify(o.why),'\\n   ',JSON.stringify(o.tell)); }''')
        say(subprocess.run(['node',f'{FIX}/work/projectr_b16_try.js'],input=CODE_,capture_output=True,text=True).stdout); raise SystemExit
    f=Flow(WF,'E2E-NEW-B16',lane='projectr')
    try:
        order=[r['id'] for r in f.rows]; ref=f.id('Refused: no allocation'); prev=order[order.index(ref)-1]; assert f.nodes[prev]['name']=='Go on' and f.nodes[prev]['type']==PATH,f.nodes[prev]
        nxt=order[order.index(ref)+1]; assert f.nodes[nxt]['name']=='Not done' and 'there is no allocation for' in f.det[nxt]['sendContent'],f.det[nxt].get('sendContent')
        many={i['name']:i['value'] for i in f.d('Does it take more than one?')['inputDatas']}; emp='6b2033a39f49f7a967ff3a37-6b202bb2e65be97d24838e62'; typ='6b2033a39f49f7a967ff3a38-6b2031c4050e3b2a11d0de30'; assert emp in f.det[nxt]['sendContent'] and typ in f.det[nxt]['sendContent']
        num_={r['name']:r['id'] for r in f.rows if r['name'] in('Start day number','End day number')}; assert len(num_)==2
        n=f.add(prev,CODE,NAME,action='102'); I=lambda k,v:dict(name=k,value=v,type=None,nodeId='')
        f.set(n,dict(actionId='102',code=CODE_,maxRetries=1,inputDatas=[I('name',f'${emp}$'),I('type',f'${typ}$'),I('byday',many['byday']),I('first',f"${num_['Start day number']}-number_fx_id$"),I('last',f"${num_['End day number']}-number_fx_id$"),I('starts',many['starts']),I('ends',many['ends']),I('unit',many['unit'])]))
        f.results(n,{'name':'Ali','type':'Annual Leave','byday':'9861:8,9862:8,9866:8','first':'9861','last':'9866','starts':'["9500"]','ends':'["9862"]','unit':'Day'})
        def why(d):
            x=[y for y in d['fields'] if y.get('alias')=='x_refuse_reason']; assert len(x)==1; x[0]['fieldValue']=f'${n}-why$'
        f.set(ref,why); f.set(nxt,{'sendContent':f'${n}-tell$'}); f.show() if '--show' in sys.argv else None
        if 'set' in sys.argv: f.publish([NAME,'Refused: no allocation','Not done'],'A refused request says which days no allocation covers')
        else: f.diff(); f.drop()
    except BaseException as e:
        say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
