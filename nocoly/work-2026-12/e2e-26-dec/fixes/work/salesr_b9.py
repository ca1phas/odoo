"""E2E-NEW-B9: Validate and Cancel of the same transfer never both go through.   python3 fixes/work/salesr_b9.py sub | order | button | receipt | validate   [publish]
   sub: the shared sub-process (made from the first step of 'order')   order / receipt / button: the three workflows that set a transfer to Cancelled call it first   validate: Validate stops while a cancellation is fresh"""
import sys, os; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *; from fixlib import _fn, _wf
P = f'{FIX}/work/salesr_b9.json'; J = json.load(open(P)) if os.path.exists(P) else {}; save = lambda **k: (J.update(k), json.dump(J, open(P, 'w')))
C_ = '6b2ff82cbb0a1fd6d9c79216'; ID = 'E2E-NEW-B9'; SN = 'Inventory Sub - a validation at work is let finish first'; SX = 'Let a validation at work finish first'
ORDER, BUTTON, RECEIPT, VALIDATE = '6b10ae6a7550ca82e6bcfcc5', '6ac5b022acc2cad9b0352570', '6b1fcb5e7550ca82e61c3789', '6ac5a9a7a7d67805999c1b2e'
SRC = """// Is Validate at work on this transfer at this moment? It takes 6 to 15 seconds and writes at its start when it began (started, Unix time).
// Whoever cancels a transfer lets it finish first and then looks again: a transfer that is Done stays Done.
// In: started, message (OK while it works; another text when it was refused), status. Out: go ('wait' or 'on'), secs (how long to wait).
function txt(v){while(v&&typeof v==='object')v=Array.isArray(v)?v[0]:(v.value||v.name||v.key||'');v=String(v===undefined||v===null?'':v).trim();if(v.charAt(0)==='['){try{return txt(JSON.parse(v));}catch(e){}}return v;}
var began=parseFloat(txt(input.started))||0,age=Date.now()/1000-began,closed=/6b909437|fce4e631|^Done$|^Cancelled$/.test(txt(input.status)),refused=!/^OK\\b/.test(txt(input.message));
var w=began>0&&age<40&&!closed&&!refused;
output={go:w?'wait':'on',secs:w?Math.max(1,Math.ceil((age<14?14:40)-age)):1,age:String(Math.round(age))};
"""
TEST = dict(started='1', message='OK', status='Ready')
def is_open(n, name, nt=SEARCH): return [cond(n, name, nt, '406', T_POSTED, 'Stock Posted', 36, '30'), cond(n, name, nt, '406', T_STATUS, 'Status', 11, '2', [dict(value=T_DONE)]), cond(n, name, nt, '406', T_STATUS, 'Status', 11, '2', [dict(value=T_CANCELLED)])]
def build_sub(g):
    st, sn = g.rows[0]['id'], g.rows[0]['name']; me = lambda n, name: [cond(n, name, SEARCH, '406', 'rowid', 'Record ID', 2, '9', [ref(st, sn, 0, '', 'rowid', 'Record ID', 8)])]
    a = g.add(st, ACTION, 'It is about to be cancelled', action='2', ws=TR); g.set(a, {'appId': TR, 'appType': 1, 'selectNodeId': st, 'actionId': '2', 'fields': [{'fieldId': C_, 'type': 2, 'fieldValue': f'${SYS}-timestampSeconds$'}]})
    b = one(g, a, 'The transfer now', TR, me); inp = lambda n: dict(started=f'${n}-{T_V}$', message=f'${n}-{T_MSG}$', status=f'${n}-{T_STATUS}$')
    c = code(g, b, 'Is it being validated?', inp(b), SRC, TEST); go = lambda n, name: [[cond(n, name, CODE, '102', 'go', 'go', 2, '1', [dict(value='wait')], at=12)]]
    _, p = branch(g, c, 'Wait for the validation?', [('Yes', go(c, 'Is it being validated?')), ('No', None)])
    d = g.add(p[0], DELAY, 'Until it is done'); g.set(d, secs((c, 'Is it being validated?')))
    e = one(g, d, 'The transfer after that', TR, me); h = code(g, e, 'Is it still being validated?', inp(e), SRC, TEST)
    _, q = branch(g, h, 'Wait a little longer?', [('Yes', go(h, 'Is it still being validated?')), ('No', None)])
    k = g.add(q[0], DELAY, 'Until it must be done'); g.set(k, secs((h, 'Is it still being validated?'))); g._read()
def call(f, after, name=None):
    st = f.rows[0]['id']; x = f.add(after, SUB, SX, ws=TR); f.set(x, {'appId': TR, 'appType': 8, 'selectNodeId': st, 'executeType': 2, 'subProcessId': J.get('sub', ''), 'subProcessName': SN, 'nextExecute': True, 'fields': [], 'executeAllCount': 50000}); return x
def finish(f, names, what):
    f._read(); f.show(); d = f.diff(quiet=True); say('differs:', {k: v[:3] for k, v in d.items()}); ok, t = f.check(); say('valid', ok, '' if ok else t[:600])
    names = names + [n for n, v in d.items() if v and all(x.startswith('.batchNodes') for x in v)]      # a list that HAP keeps by itself: which record lists stand before a step
    if 'publish' in sys.argv and ok: f.publish(names, what)
    else: f.drop()
def guarded(wid, no_text):
    """order and receipt: call, read again, go on only when it is still open, else say that the goods have left"""
    f = Flow(wid, ID, 'salesr')
    try:
        st, sn = f.rows[0]['id'], f.rows[0]['name']; x = call(f, st); u = f.d(x)['subProcessId']; save(sub=u); say('SUB', u)
        n = one(f, x, 'The transfer as it is now', TR, lambda n, name: [cond(n, name, SEARCH, '406', 'rowid', 'Record ID', 2, '9', [ref(st, sn, 0, '', 'rowid', 'Record ID', 8)])]); N = 'The transfer as it is now'
        g, p = branch(f, n, 'Is it still open?', [('Yes: cancel it', [is_open(n, N)]), ('No: it was validated first', [[cond(n, N, SEARCH, '406', T_STATUS, 'Status', 11, '1', [dict(value=T_DONE)])]])], move=True)
        tell(f, p[1], 'The goods have moved already', no_text.replace('REF', f'${n}-{T_REF}$').replace('DOC', f'${n}-{T_SRC}$')); f._read(); return f
    except BaseException as e: say(repr(e)[:700]); f.drop(); raise
if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'sub':      # made as a draft step of the order's workflow, which is thrown away again
        f = Flow(ORDER, ID, 'salesr')
        try:
            x = call(f, f.rows[0]['id']); u = f.d(x)['subProcessId']; save(sub=u); say('SUB', u); g = new_sub(u, ID)
            if len(g.nodes) == 1: build_sub(g)
            g.show(); ok, t = g.check(); say('sub valid', ok, '' if ok else t[:700])
            if ok: r = _wf.publish(s, u, True); say('sub published', (r or {}).get('isPublish'), wf_info(u))
        finally: f.drop()
    if what in ('order', 'receipt'):
        T = {'order': 'REF (DOC) was validated at the moment its order was cancelled, so it stays Done: its goods have moved. If they come back, press Create Return on REF.',
             'receipt': 'REF (DOC) was validated at the moment its order was cancelled, so it stays Done: its goods have moved. If they go back, press Create Return on REF.'}[what]
        f = guarded(ORDER if what == 'order' else RECEIPT, T)
        finish(f, [SX, 'The transfer as it is now', 'Is it still open?', 'Yes: cancel it', 'No: it was validated', 'The goods have moved already'], 'A transfer that is being validated at that moment is let finish; when it is Done then, it stays Done and the person is told, else it is cancelled as before')
    if what == 'validate':      # with E2E-WMS-B5: the reason names the typed number
        f = Flow(VALIDATE, ID, 'salesr')
        try:
            K = 'Is it being cancelled?'; cur = f.id('Current'); n = one(f, 'Clear Validation', K, TR, lambda n, name: [cond(n, name, SEARCH, '406', 'rowid', 'Record ID', 2, '1', [ref(cur, 'Current', SEARCH, '406', 'rowid', 'Record ID')])])
            A = 'Availability - anything to validate?'; old = f.code(A)
            x1 = "var only=pick>0||has(input.picked_move),msg='';\nif(!draft&&lines>0){"; assert old.count(x1) == 1
            new = old.replace(x1, "var only=pick>0||has(input.picked_move),msg='';\n// Whoever cancels a transfer notes it first (cancelling: the second at which it began) and lets a validation at work finish. A validation that finds the note moves nothing: so never both go through.\nvar began=num(input.cancelling);\nif(/fce4e631|^\\W*cancelled\\W*$/i.test(txt(input.state))||(began>0&&Date.now()/1000-began<120))msg='It was cancelled at the same moment, so nothing was moved.';\nelse if(!draft&&lines>0){")
            f.set(A, lambda d: (d.update(code=new), d['inputDatas'].extend([dict(name='cancelling', value=f'${n}-{C_}$', type=None, nodeId=''), dict(name='state', value=f'${n}-{T_STATUS}$', type=None, nodeId='')])))
            f.results(A, dict(status='Ready', usage='Internal', qty='["1"]', res='["1"]', state='Ready'))
            W = 'What to tell'; old = f.code(W); y1 = "if (!closed && (txt(input.tagged)"; assert old.count(y1) == 1
            f.set(W, lambda d: d.update(code=old.replace(y1, "if ((!closed || /cancelled at the same moment/.test(raw)) && (txt(input.tagged)"))); f.results(W, dict(mode='transfer', tagged='1', ref='WH/OUT/1', message='[Availability] It was cancelled at the same moment, so nothing was moved.', status='Cancelled'))
            R = 'The reason in plain words'; old = f.code(R); z1 = "} else if (mode === 'line') {\n"; assert old.count(z1) == 1
            f.set(R, lambda d: (d.update(code=old.replace(z1, z1 + "  // A number was typed, but there is no lot with it: say so (makes: does this operation type make new lots?).\n  if (txt(input.typed) && why.indexOf(LOTS) >= 0) why = why.replace(LOTS, 'there is no lot or serial number \"' + txt(input.typed) + '\" for this product' + (/^(1|true)$/i.test(txt(input.makes)) ? ' yet. Wait a moment, then validate again.' : ', and this operation type makes no new ones. Choose one that exists, or leave the quantity at 0.'));\n")),
                                 d['inputDatas'].extend([dict(name='typed', value=f"${f.id('Errors')}-6ac3239c0e590eb436fe2de9$", type=None, nodeId=''), dict(name='makes', value=f"${f.id('Barcode rules - operation type')}-6ac326446f62fbbb4fe6e700$", type=None, nodeId='')])))
            f.results(R, dict(mode='line', doc='WH/IN/1', ref='SML/1', message='product: tracked stock requires a lot/serial', typed='ABC-1', makes='0'))
            d = f.diff(quiet=True); say('differs:', {k: v[:4] for k, v in d.items()}); ok, t = f.check(); say('valid', ok, '' if ok else t[:600])
            if 'publish' in sys.argv and ok: f.publish([K, A, W, R], 'Validate moves nothing when the transfer was cancelled at the same moment, and says so. When a typed lot number has no lot, the reason names it')
            else: f.drop()
        except BaseException as e: say(repr(e)[:700]); f.drop(); raise
    if what == 'button':
        f = Flow(BUTTON, ID, 'salesr')
        try:
            call(f, f.rows[0]['id']); f._read(); T = f"${f.id('Current')}-{T_REF}$ is done or cancelled already, so it was not cancelled. Goods that have moved come back with Create Return."
            f.set('Closed Transfer', dict(sendContent=T)) if False else [f.set(i, {('sendContent' if r['type'] == CC else 'content'): T}) for i, r in list(f.nodes.items()) if r['name'].startswith('Closed Transfer')]
            finish(f, [SX, 'Closed Transfer'], 'A transfer that is being validated at that moment is let finish first; when it is Done then, it is not cancelled, and the message says so')
        except BaseException as e: say(repr(e)[:700]); f.drop(); raise
    if what in ('order2', 'receipt2'):      # the notice goes to the salesperson or buyer: the initiator of such a run is a workflow, not the person who pressed Cancel
        so = what == 'order2'; f = Flow(ORDER if so else RECEIPT, ID, 'salesr'); ws = '6ab09897e43d174ab3752d7b' if so else '6b1fa8816833155b66a6260a'; rf, rn = ('6ac313b75e337edf2bf1ba17', 'Sales Order') if so else ('6b1fcacf050e3b2a11d0c49f', 'Purchase Orders')
        try:
            N = 'The transfer as it is now'; t = f.id(N); O = 'Its order'; p = f.id('No: it was validated first')
            n = one(f, p, O, ws, lambda n, name: [cond(n, name, SEARCH, '406', 'rowid', 'Record ID', 2, '1', [ref(t, N, SEARCH, '406', rf, rn)])])
            who = lambda cid, label: {'type': 6, 'entityId': n, 'entityName': O, 'roleId': cid, 'roleTypeId': 0, 'roleName': label, 'avatar': '', 'count': 0, 'controlType': 26, 'flowNodeType': 7, 'actionId': '406', 'appType': 1}
            A = [who('6ab0bff27d58b0f449316ae1', 'Salesperson')] if so else [who('6b1fa881a62994a5e39a2c28', 'Buyer'), who('6b2b8883ee32e0febcf2832b', 'Requested by')]
            for i, r in list(f.nodes.items()):
                if r['name'].startswith('The goods have moved already'): f.set(i, {'accounts': A})
            finish(f, [O, 'The goods have moved already'], 'The notice about goods that left while the order was cancelled goes to the salesperson (or the buyer)')
        except BaseException as e: say(repr(e)[:700]); f.drop(); raise
    if what in ('told', 'toldpo'):      # a delivery that was validated a few seconds before the order was cancelled: done when the workflow looks, so the person is told as well
        so = what == 'told'; f = Flow('6b10ae657550ca82e6bcedd7' if so else '6b1fcb4a7550ca82e61c36a6', ID, 'salesr'); open_ = 'Its deliveries that are not done or cancelled' if so else 'Its receipts not done or cancelled'
        try:
            st, sn = f.rows[0]['id'], f.rows[0]['name']; A = 'Its deliveries that are done' if so else 'Its receipts that are done'; C = 'Was one of them validated just now?'; o = f.d(open_); conds = [c for q in o['filters'] for g in q['conditions'] for c in g]; link = [c for c in conds if c['filedValue'] in ('Sales Order', 'Purchase Orders')]; assert len(link) == 1, [c['filedValue'] for c in conds]
            n = f.add(st, MANY, A, action='400', ws=TR); k = copy.deepcopy(link[0]); k.update(nodeId=n, nodeName=A)
            f.set(n, {'appId': TR, 'appType': 1, 'actionId': '400', 'executeType': 2, 'numberFieldValue': {'fieldValue': '100'}, 'sorts': [{'controlId': 'utime', 'controlType': 16, 'isAsc': False}], 'filters': [{'spliceType': 1, 'conditions': [[k, cond(n, A, MANY, '400', T_STATUS, 'Status', 11, '9', [dict(value=T_DONE)])]]}]})
            src = """// Which of the finished transfers were validated in the last two minutes? The person who cancelled the order cannot have seen that yet.
// In: started (when each validation began, Unix time), ref (their references). Out: tell '1' or '0', names.
function list(v){if(Array.isArray(v))return v;v=String(v===undefined||v===null?'':v).trim();if(!v)return [];if(v.charAt(0)==='['){try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){}}return [v];}
var a=list(input.started),r=list(input.ref),now=Date.now()/1000,out=[];
for(var i=0;i<r.length;i++){var t=parseFloat(a[i])||0;if(t>0&&now-t<120&&r[i])out.push(String(r[i]));}
output={tell:out.length?'1':'0',names:out.join(', ')};
"""
            c = code(f, n, C, dict(started=f'${n}-{T_V}$', ref=f'${n}-{T_REF}$'), src, dict(started='["1"]', ref='["WH/OUT/1"]'))
            _, p = branch(f, c, 'Is there one to tell about?', [('Yes: its goods have moved', [[cond(c, C, CODE, '102', 'tell', 'tell', 2, '1', [dict(value='1')], at=12)]]), ('No', None)])
            who = lambda cid, label: {'type': 6, 'entityId': st, 'entityName': sn, 'roleId': cid, 'roleTypeId': 0, 'roleName': label, 'avatar': '', 'count': 0, 'controlType': 26, 'flowNodeType': 0, 'appType': 1}
            W = [who('6ab0bff27d58b0f449316ae1', 'Salesperson')] if so else [who('6b1fa881a62994a5e39a2c28', 'Buyer'), who('6b2b8883ee32e0febcf2832b', 'Requested by')]; no = f"${st}-{'6ab0a141805aef703286cf7f' if so else '6b1fa881a62994a5e39a2c20'}$"
            tell(f, p[0], 'The goods have moved just before', f"{no} was cancelled, but its goods have moved already: ${c}-names$ was validated just before and stays Done. If they {'come' if so else 'go'} back, press Create Return on it.", W)
            finish(f, [A, C, 'Is there one to tell about?', 'Yes: its goods have moved', 'No', 'The goods have moved just before'], 'When a transfer of the order was validated in the last two minutes, the person who cancelled the order is told')
        except BaseException as e: say(repr(e)[:700]); f.drop(); raise
