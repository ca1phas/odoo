#!/usr/bin/env python3
"""One commit on top of 19.0 through the GitHub API (the clone is shallow), on the session's branch.   push.py "title" body.md files..."""
import base64, json, subprocess, sys
from pathlib import Path
R = 'repos/ca1phas/odoo'; B = 'travis/loving-johnson-53c0v5'
def gh(path, method='GET', data=None):
    a = ['gh', 'api', f'{R}/{path}', '-X', method] + (['--input', '-'] if data is not None else [])
    r = subprocess.run(a, input=json.dumps(data) if data is not None else None, capture_output=True, text=True)
    if r.returncode: sys.exit(f'{method} {path}: {r.stderr[:400]} {r.stdout[:400]}')
    return json.loads(r.stdout) if r.stdout.strip() else {}
title, body = sys.argv[1], Path(sys.argv[2]).read_text('utf-8'); files = [f.split('=', 1) for f in sys.argv[3:]]   # path in the repository = local file
head = gh('git/ref/heads/19.0')['object']['sha']; tree0 = gh(f'git/commits/{head}')['tree']['sha']
old = gh(f'git/ref/heads/{B}')['object']['sha']; cmp = gh(f'compare/19.0...{B}'); assert cmp['ahead_by'] == 0, f"the branch holds {cmp['ahead_by']} commits that are not in 19.0"
tree = []
for path, local in files:
    b = gh('git/blobs', 'POST', {'content': base64.b64encode(Path(local).read_bytes()).decode(), 'encoding': 'base64'}); tree.append({'path': path, 'mode': '100644', 'type': 'blob', 'sha': b['sha']})
t = gh('git/trees', 'POST', {'base_tree': tree0, 'tree': tree})
msg = title + '\n\n' + body.split('\n---\n')[0].strip() + '\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JA1QJZVxtkpmrLZCEi6qWC'
c = gh('git/commits', 'POST', {'message': msg, 'tree': t['sha'], 'parents': [head]})
gh(f'git/refs/heads/{B}', 'PATCH', {'sha': c['sha'], 'force': True}); print('branch', old[:8], '->', c['sha'][:8], 'on', head[:8], len(files), 'files')
