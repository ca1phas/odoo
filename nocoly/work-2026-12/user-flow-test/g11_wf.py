from fixlib import *
from fixlib import _fn
NEW='6b2e247bbb0a1fd6d9c6e14a'; OLD='6ab607357d58b0f44955a488'; D='6aad111d7d58b0f449314227'
HEAD=open('code_month.js').read()
C1=HEAD+'''if (inList && closes !== held) out.key = BASE + closes;           // the date was given: its month
if (!inList && held) out.clear = '1';
output = out;
'''
C2=HEAD+'''// input.times: made|last changed. A new record that came with a date of its own keeps that date; the month follows it
function sec(s) { var t = String(s || '').match(/(\\d{4})-(\\d{1,2})-(\\d{1,2})[T ](\\d{1,2}):(\\d{1,2})(?::(\\d{1,2}))?/); return t ? Date.UTC(+t[1], +t[2] - 1, +t[3], +t[4], +t[5], +(t[6] || 0)) / 1000 : /^\\d{13}$/.test(s) ? +s / 1000 : -1; }
var t = String(input.times || '').split('|'), a = sec(t[0]), b = sec(t[1]), age = a > 0 && b > 0 ? b - a : -1;
if (held && closes !== held && !(closes && age >= 0 && age < 20)) {   // the card was moved: the last day of that month
  var y = Math.floor(held / 100), mo = held % 100;
  out.date = y + '-' + p2(mo) + '-' + p2(new Date(Date.UTC(y, mo, 0)).getUTCDate());
} else if (!held && inList && age > 120) out.clear = '1';          // the card was moved to the column without a month: no date any more
output = out;
'''
if __name__=='__main__':
    # try outside the app
    import tempfile
    for nm,c in (('C1',C1),('C2',C2)):
        js='const f=new Function("input","let output;"+'+json.dumps(c)+'+";return output");const K="00000000-0000-4000-8000-000000";'
        js+='for(const i of [{closes:"2027-3",month:""},{closes:"2027-3",month:"[\\""+K+"202703\\"]"},{closes:"",month:K+"202703",times:"2026-12-25 10:00:00|2026-12-25 11:00:00"},{closes:"",month:""},{closes:"1899-12",month:K+"202612"},{closes:"2040-1",month:"",times:"2026-12-25 10:00:00|2026-12-25 11:00:00"},{closes:"2027-3",month:K+"202802",times:"2026-12-25 10:00:00|2026-12-25 11:00:00"},{closes:"2027-3",month:K+"202802",times:"2026-12-25 10:00:00|2026-12-25 10:00:09"},{closes:"2027-3",month:"",times:"2026-12-25 10:00:00|2026-12-25 11:00:00"}])console.log(JSON.stringify(f(i)));'
        print(nm); print(subprocess.run(['node','-e',js],capture_output=True,text=True))
