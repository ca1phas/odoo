import json,sys
f=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/flows/finance.json'))
for fl in f['flows']:
    if fl['id'] in sys.argv[1:]:
        print(fl['id'],{k:v for k,v in fl.items() if k not in('steps','id')})
        for s in fl['steps']: print(f"{s['no']}. [{s['type']}] {s['where']} :: {s['do']}\n   => {s['expect']}")
