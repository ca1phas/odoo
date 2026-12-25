#!/usr/bin/env python3
"""add or replace a flow verdict and findings: stdin = python dict {flow:{}, findings:[], noticed:[]}"""
import json,sys,ast
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/hr.json';d=json.load(open(p));n=ast.literal_eval(sys.stdin.read())
f=n.get('flow')
if f: d['flows']=[x for x in d['flows'] if x['id']!=f['id']]+[f]
for g in n.get('findings',[]): d['findings']=[x for x in d['findings'] if x['id']!=g['id']]+[g]
for t in n.get('noticed',[]):
    if t not in d['noticed']: d['noticed'].append(t)
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);print('flows',[x['id']+' '+x['verdict'] for x in d['flows']],'findings',[x['id'] for x in d['findings']])
