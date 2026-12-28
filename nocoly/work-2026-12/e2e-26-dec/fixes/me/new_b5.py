"""E2E-NEW-B5: a PDF in an email keeps its whole name (numbers and dates with "/" were cut: "2026.pdf", "00099.pdf").   python3 fixes/me/new_b5.py payment|statement|till|delivery"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/mail']
from fixlib import *
import mails
W='The words of the email'; PLAIN="\n// The name of the attached file: a slash would cut it off (26/12/2026 becomes 26-12-2026, INV/2026/1 becomes INV_2026_1)\nif (typeof output === 'object' && output) output.file = String(%s).replace(/(^|\\D)(\\d\\d)\\/(\\d\\d)\\/(\\d{4})(?!\\d)/g, '$1$2-$3-$4').replace(/[\\/\\\\:*?\"<>|]+/g, '_');\n"
C={'payment':("text(input.title) + ' - ' + text(input.number)",'The PDF',None),
   'statement':("text(input.title) + ' - ' + text(input.filename)",'The PDF',('filename','$6b2ac607f628c04aa3d2f433-6b2ac5704c38d63d3e7f4f7b$')),
   'till':("'Receipt ' + text(input.number)",'The receipt as a PDF',None),
   'delivery':("'Delivery Slip - ' + text(input.number)",'The delivery slip',None)}
for k in sys.argv[1:]:
    expr,step,more=C[k]; f=Flow(mails.M[k]['wf'],'E2E-NEW-B5',lane='me')
    try:
        c=f.code(W)
        if '(?!\\d)/g' in c: say(k,'done already'); f.drop(); continue
        if 'output.file' in c: c=c[:c.index('// The name of the attached file')].rstrip(); more=None      # an earlier try of ours
        assert 'function text(' in c, 'no text()'
        d=f.d(W); ins=d['inputDatas']+([dict(name=more[0],value=more[1],type=None,nodeId='')] if more else [])
        f.set(W,dict(code=c.rstrip()+'\n'+PLAIN%expr,inputDatas=ins)); f.results(W,{x['name']:(x['value'] if '$' not in (x['value'] or '') else {'number':'A/2026/1','title':'Paper','total':'10','amount':'10','filename':'X - 26/12/2026','email':'a@example.com','contactid':'1','mode':'mail'}.get(x['name'],'')) for x in ins})
        old=f.d(step)['fileName']
        if '-file$' not in old: f.set(step,dict(fileName=f'${f.id(W)}-file$')); got=f.d(step); say('  file name:',old,'->',got['fileName'],'| pdf',got.get('pdf'))
        f.publish([W,step],'The attached PDF keeps its whole name: slashes in numbers and dates no longer cut it off')
    except BaseException as e: say('STOPPED',k,(str(e) or repr(e))[:600]); f.drop(); raise SystemExit(1)
