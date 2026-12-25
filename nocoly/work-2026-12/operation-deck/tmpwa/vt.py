# vt.py : reads lines "worksheet|view|deck ref|all" and prints a JS snippet that compares totals
import json,sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
menu=[m for m in json.load(open(S+'/menu.json')) if m['type']==0]; byname={}
for m in menu: byname.setdefault(m['name'],m['id'])
rows=[]
for l in sys.stdin.read().strip().split('\n'):
    w,v,ref,al=(l.split('|')+['',''])[:4]; i=byname[w]; d=json.load(open(f'{S}/ws/{i}.json')); x=[y for y in (d.get('views') or d['info']['views']) if y['name']==v]
    if not x: print('// no view',w,v,file=sys.stderr); continue
    rows.append([w,v,ref,al,i,x[0]['viewId']])
print('const rows = '+json.dumps(rows)+''';
const viewTotal = async (id, v) => (await api.call('Worksheet/GetFilterRows', { worksheetId: id, viewId: v, appId: '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', searchType: 1, status: 1, pageSize: 1, pageIndex: 1, keyWords: '', filterControls: [], sortControls: [], isGetWorksheet: false })).count;
const deckTotal = async (ref, all) => { await go(ref); if (all) { for (let i = 0; i < 6; i++) { const had = await F().evaluate(() => { const b = document.querySelector('.dk-facet button'); if (b) b.click(); return !!b; }); if (!had) break; await sleep(200); await quiet(); } } const p = await F().evaluate(() => { const e = document.querySelector('.dk-pager span'); return e ? e.innerText : '0'; }); return Number(String(p).split('/').pop().replace(/\\D/g, '')); };
await bundle(); await load(); for (const [w, v, ref, all, id, vid] of rows) { const a = await viewTotal(id, vid).catch(e => String(e).slice(0, 80)); const b = await deckTotal(ref, all); log(`${a === b ? 'same' : 'DIFF'}  ${w} > ${v}: ${a}   ${ref}: ${b}`); }''')
