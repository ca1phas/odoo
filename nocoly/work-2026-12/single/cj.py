import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def cs(conds):
    out=[]
    for g in conds or []:
        out.append(' AND '.join(f"[{c.get('nodeName','')[:40]}].{c.get('filedValue')}({c.get('filedTypeId')}) #{c.get('conditionId')} "+','.join(str((v.get('value') or {}).get('value') if isinstance(v.get('value'),dict) else v.get('value') or v.get('controlName')) for v in c.get('conditionValues') or []) for c in g))
    return '\n     OR '.join(out)
