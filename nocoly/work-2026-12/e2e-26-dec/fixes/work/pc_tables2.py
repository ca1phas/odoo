"""which fields a line table shows on a phone (h5abstractids).   python3 fixes/work/pc_tables2.py look | write <worksheet>..."""
import sys, json; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
# a phone draws the first THREE, in the order of this list (the first is the widest); a fourth is kept for a screen that shows more
T = {('Orders', 'Order Lines'): ['Product', 'Quantity', 'Unit Price', 'Subtotal'], ('Purchase Orders', 'Order Lines'): ['Product', 'Quantity', 'Unit Price', 'Subtotal'],
     ('Invoices', 'Lines'): ['Label', 'Quantity', 'Unit Price', 'Subtotal'], ('Invoices', 'Items'): ['Account', 'Debit', 'Credit', 'Label'], ('Repair Orders', 'Parts'): ['Product', 'Demand', 'Type', 'Availability'],
     ('Repair Orders', 'Services'): ['Service', 'Quantity', 'Unit', 'Description'], ('Pricelists', 'Rules'): ['Product', 'Fixed Price', 'Discount', 'Min. Quantity'], ('Sessions', 'Counted by Method'): ['Payment Method', 'Counted', 'Difference', 'Expected'],
     ('Journals', 'Payment Methods'): ['Name', 'Payment Type', 'Outstanding Account', 'Payment Method'], ('Payment Terms', 'Due Terms'): ['Due', 'Value', 'After', 'Delay Type'], ('Accrual Plans', 'Milestones'): ['Rate', 'Frequency', 'Start after', 'Start unit'],
     ('Activity Plans', 'Activities To Create'): ['Summary', 'Activity Type', 'Assignment', 'Interval']}
def ids(x, want):
    ch = {y['controlId']: y for y in Sheet(x['dataSource']).controls}; out = []
    for n in want:
        l = [i for i in x.get('showControls') or [] if i in ch and ch[i]['controlName'] == n and (ch[i].get('fieldPermission') or '111')[0] != '0']
        if len(l) != 1: raise Stop(f"{x['controlName']}: {len(l)} visible columns called {n}")
        out.append(l[0])
    return out
if __name__ == '__main__':
    a = sys.argv[1:]; by = {}
    for (w, t), want in T.items(): by.setdefault(w, []).append((t, want))
    for w, l in by.items():
        if a[0] == 'write' and w not in a[1:]: continue
        sh = Sheet(w, 'E2E-NEW-B29', 'extrar'); ch = {}
        for t, want in l:
            x = next(c for c in sh.controls if c['type'] == 34 and c['controlName'] == t); now_ = (x.get('advancedSetting') or {}).get('h5abstractids'); v = json.dumps(ids(x, want))
            say(w, '›', t, 'now', now_, '->', want, '' if a[0] == 'look' else 'already there' if now_ == v else 'to write')
            if now_ != v: ch[x['controlId']] = {'advancedSetting': {'h5abstractids': v}}
        if a[0] == 'write' and ch: sh.change(ch, 'the fields of the line table that a phone shows: ' + '; '.join(f"{t}: {', '.join(n)}" for t, n in l))
