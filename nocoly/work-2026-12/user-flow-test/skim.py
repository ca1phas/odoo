import json,sys
d=json.load(open(f'flows/{sys.argv[1]}.json')); n=int(sys.argv[2]) if len(sys.argv)>2 else 85
for f in d['flows']:
    print('\n'+f['id'],f['name'],'|',f['who'],'|',f['kind']); print(' '+' ; '.join(f"{s['no']}{'!' if s.get('type')=='refusal' else ''} {s['do'][:n]}" for s in f['steps']))
