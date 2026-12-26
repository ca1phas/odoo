# the ids and names of the current run of a flow, as a JavaScript line: const Z = {...}
import json,sys
d=json.load(open(f'state/{sys.argv[1]}.json')); print('const Z = '+json.dumps(d['runs'][str(d['run'])])+';')
