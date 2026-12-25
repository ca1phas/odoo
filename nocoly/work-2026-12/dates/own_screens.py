#!/usr/bin/env python3
"""The own screens of EMS write dates as DD/MM/YYYY hh:mm:ss AM/PM.   own_screens.py make | save <key>
   make: reads the live code, changes only the places that show a date, writes own_new.json; save: one field, pinned to the version read, with backup"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
HELP="const sayMoment = (v) => { const m = String(v || '').match(/^(\\d{4})-(\\d{2})-(\\d{2})(?:[T ](\\d{2}):(\\d{2})(?::(\\d{2}))?)?/); if (!m) return String(v || ''); const h = Number(m[4]); return m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + String(h % 12 || 12).padStart(2, '0') + ':' + m[5] + ':' + (m[6] || '00') + (h < 12 ? ' AM' : ' PM') : ''); };"
NOTE="  // dates as everywhere in EMS: DD/MM/YYYY hh:mm:ss AM/PM\n"
REPORT=[("  const period = (a, b) => { setFrom(a);",NOTE+"  "+HELP+"\n  const period = (a, b) => { setFrom(a);"),
 ("asOf: stamp(new Date()).slice(0, 16), ...w }","asOf: sayMoment(stamp(new Date())), ...w }"),
 ("[here.from, here.to].filter(Boolean).join(' – ') : data.from.replace('T', ' ') + ' – ' + data.to.replace('T', ' ')","[here.from, here.to].filter(Boolean).map(sayMoment).join(' – ') : sayMoment(data.from) + ' – ' + sayMoment(data.to)"),
 ("' · opened ' + t(s.from)","' · opened ' + t(sayMoment(s.from))"),("', closed ' + t(s.to)","', closed ' + t(sayMoment(s.to))"),
 ("from: String(s[F.sesStart] || '').slice(0, 16), to: String(s[F.sesStop] || '').slice(0, 16)","from: String(s[F.sesStart] || '').slice(0, 19), to: String(s[F.sesStop] || '').slice(0, 19)"),
 ("""<input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} onBlur={follow} className="border rounded-lg px-2 py-1" />""","""<label className="relative border rounded-lg px-2 py-1 bg-white">{sayMoment(from) || 'From'}<input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} onBlur={follow} onClick={(e) => { try { e.target.showPicker(); } catch (x) { /* typed instead */ } }} className="absolute inset-0 w-full opacity-0" /></label>"""),
 ("""<input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} onBlur={follow} className="border rounded-lg px-2 py-1" />""","""<label className="relative border rounded-lg px-2 py-1 bg-white">{sayMoment(to) || 'To'}<input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} onBlur={follow} onClick={(e) => { try { e.target.showPicker(); } catch (x) { /* typed instead */ } }} className="absolute inset-0 w-full opacity-0" /></label>""")]
CH={'till':('POS Terminals','Terminal Cashier Screen',[
  ("  const sayTime = (at, day) => (at.slice(0, 10) === (day || stamp(new Date())).slice(0, 10) ? at.slice(11) : at);",NOTE+"  "+HELP+"\n  const sayTime = (at, day) => sayMoment(at).replace(/:\\d\\d (AM|PM)$/, ' $1').slice(at.slice(0, 10) === (day || stamp(new Date())).slice(0, 10) ? 11 : 0);"),
  ("{at.slice(11)}{full ? ' full' : ''}","{sayTime(at, at)}{full ? ' full' : ''}"),("{x.expired ? 'Expired ' : 'Expires '}{x.expiry}</span>","{x.expired ? 'Expired ' : 'Expires '}{sayMoment(x.expiry)}</span>"),
  ("[String(o.date || '').slice(0, 16), o.time &&","[sayMoment(o.date), o.time &&"),('<div className="text-xs text-slate-400">{t.at}{t.time','<div className="text-xs text-slate-400">{sayMoment(t.at)}{t.time'),
  ('<div className="text-center">{s.date}</div>','<div className="text-center">{sayMoment(s.date)}</div>')]),
 'daily':('Sessions','Daily Sales Report',REPORT),'sales':('Sales Details','Report',REPORT),
 'avail':('Transfers','Product Availability',[("toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })","toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })")]),
 'scan':('Barcode','Scan Screen',[("  const dayWord = (v) =>",NOTE+"  "+HELP+"\n  const dayWord = (v) =>"),("<div>{(r.sched || '').slice(0, 16)}</div>","<div>{sayMoment(r.sched)}</div>")])}
def new(js,prs):
    for a,b in prs:
        if js.count(a)!=1: raise Stop(f'{js.count(a)} places instead of one: {a[:90]}')
        js=js.replace(a,b)
    return js
if __name__=='__main__':
    if sys.argv[1]=='make':
        J=json.load(open('../dates/own.json')); out={}
        for k,(w,c,prs) in CH.items():
            js=J[w+'|'+c][2]
            try: out[k]=new(js,prs); print(k,w,'›',c,len(js),'->',len(out[k]))
            except Stop as e: print(k,'NOT POSSIBLE',e)
        json.dump(out,open('../dates/own_new.json','w'),ensure_ascii=False)
    else:
        for k in sys.argv[2:]:
            w,c,prs=CH[k]; sh=Sheet(w,'DATES','dates'); f=sh.c(c); js=f['advancedSetting']['custom_js']
            if 'sayMoment' in js or (k=='avail' and "month: '2-digit'" in js): print(k,'has it already'); continue
            n=new(js,prs); sh.change({f['controlId']:{'advancedSetting':{'custom_js':n}}},'Dates on this screen are written DD/MM/YYYY hh:mm:ss AM/PM (Travis, 25 Dec)'); got=sh.c(c)['advancedSetting']['custom_js']; print(k,'saved, read back the same:',got==n)
