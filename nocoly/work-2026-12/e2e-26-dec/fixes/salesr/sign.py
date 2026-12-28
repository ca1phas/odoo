"""python3 fixes/salesr/sign.py <key in state.json> …   writes a signature on own orders as the signing page does, and shows what came of it"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
import math, struct, tempfile, zlib
M=json.load(open(f'{UAT}/fixes/salesr/state.json')); W='6ab09897e43d174ab3752d7b'; P=f'{UAT}/fixes/salesr/sign.url'
def url():
    if os.path.exists(P): return open(P).read()
    w,h=240,80; ink={(x,int(40+18*math.sin(x/14)*math.cos(x/37))+dy) for x in range(20,220) for dy in (-1,0,1)}
    raw=b''.join(b'\0'+b''.join(b'\0\0\0' if (x,y) in ink else b'\xff\xff\xff' for x in range(w)) for y in range(h)); ck=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    png=b'\x89PNG\r\n\x1a\n'+ck(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ck(b'IDAT',zlib.compress(raw))+ck(b'IEND',b'')
    with tempfile.NamedTemporaryFile(suffix='.png',prefix='test-signature-',delete=False) as fh: fh.write(png)
    r=subprocess.run(['hap','--profile','nocoly','--json','upload',fh.name,'--worksheet-id',W,'-a',APP],capture_output=True,text=True); os.unlink(fh.name); g=json.loads(r.stdout); g=g[0] if isinstance(g,list) else (g.get('data') or [g]); g=g[0] if isinstance(g,list) else g
    u=g['serverName']+g['key']; open(P,'w').write(u); return u
def row(i):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':i,'getType':1,'appId':APP}); d=d.get('data',d); r=d.get('rowData'); return json.loads(r) if isinstance(r,str) else r
N={'Status':'6ab0a847e54d2a34fa4e7b96','Signature':'6ab10089e54d2a34fa4e88c5','Signed By':'6ab10089e54d2a34fa4e88c6','Signed On':'6ab10089e54d2a34fa4e88c7','Number':'6ab0a141805aef703286cf7f'}
OPT={'df9b6145':'Sales Order','a3d06913':'Cancelled','e43e8565':'Quotation','9dee5df2':'Quotation Sent'}
def show(k):
    r=row(M[k]); st=str(r.get(N['Status'])); say(k,r.get(N['Number']),next((v for a,v in OPT.items() if a in st),st),'| signature',bool(r.get(N['Signature'])),'| by',r.get(N['Signed By']) or '-','| on',r.get(N['Signed On']) or '-')
if __name__=='__main__':
    ks=[k for k in sys.argv[1:] if k!='--look']
    if '--look' not in sys.argv:
        u=url()
        for k in ks:
            r=s.api_call('Worksheet','UpdateWorksheetRow',{'appId':APP,'worksheetId':W,'rowId':M[k],'getType':1,'newOldControl':[{'controlId':N['Signature'],'type':42,'value':u},{'controlId':N['Signed By'],'type':2,'value':'TEST Nurul Huda'}]}); d=r.get('data',r); say('written',k,(d or {}).get('resultCode') if isinstance(d,dict) else str(d)[:100])
        time.sleep(35)
    for k in ks: show(k)
