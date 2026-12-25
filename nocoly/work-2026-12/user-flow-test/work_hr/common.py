FLOWS=[]
def s(do, where, expect, type='normal'): return dict(do=do, where=where, expect=expect, type=type)
def flow(id, name, who, kind, goal, start, steps, covers, basis):
    FLOWS.append(dict(id=id, name=name, who=who, goal=goal, kind=kind, start=start, steps=[dict(no=i+1, **x) for i,x in enumerate(steps)], covers=covers, basis=basis))
