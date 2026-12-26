#!/usr/bin/env python3
"""EMS print templates (Word): ONE look for all papers. The rules stand in STYLE.md; the look stands here in LOOK and in the PARTS, and nowhere else.
   python3 build.py [name or id …]      old/<id>.docx → new/<id>.docx, for every paper that has a plan in PAPERS (or the ones named)
A paper is a list of parts; a paper never sets a colour, a size or a space of its own. The marks #{…} are compared with the live template: a difference stops the build."""
import collections, json, os, re, sys, zipfile
from xml.sax.saxutils import escape
HERE = os.path.dirname(os.path.abspath(__file__))

# ───────────────────────── LOOK ─────────────────────────
BRAND, DEEP, INK, SOFT, GROUND, LINE, WHITE = '1677FF', '004DBA', '0B1F3A', '5B6B82', 'F5F9FE', 'DCE8FA', 'FFFFFF'
FONT = 'Arial'                                                   # Latin and East Asian, as in the live templates
A4 = dict(PAPER=(11906, 16838), WIDTH=10206, SIDE=850, TOP=700, BOTTOM=1080, FOOT=480, PAD=130, IN=60, BLACK=False)      # twips (1/20 pt); 850 = 15 mm; PAD text to the edge of a ground, IN between two columns
ROLL = dict(PAPER=(4536, 11339), WIDTH=4082, SIDE=227, TOP=284, BOTTOM=284, FOOT=0, PAD=0, IN=50, BLACK=True)             # till receipt, 80 mm: same parts and order, black ink only
ON_ROLL = {'Company': 12, 'Paper title': 14}                     # the two sizes that are too big for 72 mm of text
def use(page): globals().update(page)
use(A4)
GAP_TITLE, GAP, GAP_TABLE, GAP_SMALL = 380, 240, 200, 130                      # white between the parts
STYLES = {            # size pt, bold, colour, line height, before pt, after pt
    'Text':       (9.5, 0, INK,   1.25, 0, 3),                   # also what HAP puts in for a rich text field
    'Company':    (15,  1, INK,   1.1,  0, 2),
    'Company line': (8.5, 0, SOFT, 1.25, 0, 0),
    'Paper title': (22, 1, INK,   1.05, 0, 0),
    'Heading':    (10.5, 1, DEEP, 1.1,  0, 4),
    'Label':      (8,   0, SOFT,  1.2,  0, 1),
    'Fact':       (9.5, 1, INK,   1.2,  0, 0),
    'Name':       (10.5, 1, INK,  1.2,  0, 1),
    'Address':    (9,   0, INK,   1.25, 0, 0),
    'Column':     (8,   1, INK,   1.2,  0, 0),
    'Cell':       (9,   0, INK,   1.25, 0, 0),
    'Cell small': (8,   0, INK,   1.2,  0, 0),                   # a wide table is the same table with this cell
    'Cell big':   (12,  1, INK,   1.0,  0, 0),                   # quantities on papers for work
    'Sum':        (9.5, 0, INK,   1.45, 0, 0),
    'Due':        (11,  1, INK,   1.6,  0, 0),
    'Total':      (14,  1, WHITE, 1.1,  0, 0),
    'Foot':       (8,   0, SOFT,  1.1,  0, 0),
}
sid = lambda name: 'Normal' if name == 'Text' else 'EMS' + name.title().replace(' ', '')

# ───────────────────────── XML ─────────────────────────
NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
TINY = '<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>'
FOLD = '<w:r><w:rPr><w:spacing w:val="48"/><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r>'      # a space between two marks that takes no height when both are empty
FIELD = lambda name: ''.join(f'<w:r>{x}</w:r>' for x in ('<w:fldChar w:fldCharType="begin"/>', f'<w:instrText xml:space="preserve"> {name} </w:instrText>', '<w:fldChar w:fldCharType="separate"/>', '<w:t>1</w:t>', '<w:fldChar w:fldCharType="end"/>'))

def p(style, *runs, jc='', left=0, right=0, keep=False, extra=''):
    """A paragraph. Its end mark is 1 pt high, so a line whose field is empty folds away instead of leaving a hole."""
    body = ''.join(x if x.startswith('<w:') else f'<w:r><w:t xml:space="preserve">{escape(x)}</w:t></w:r>' for x in runs if x)
    ind = f'<w:ind w:left="{left}" w:right="{right}"/>' if left or right else ''
    return f'<w:p><w:pPr><w:pStyle w:val="{sid(style)}"/>{"<w:keepNext/>" if keep else ""}{extra}{ind}{f"""<w:jc w:val="{jc}"/>""" if jc else ""}{TINY}</w:pPr>{body}</w:p>'
def space(h): return f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="{h}" w:lineRule="exact"/>{TINY}</w:pPr></w:p>'
def edge(**e):
    return ''.join(f'<w:{k} w:val="single" w:sz="{e[k][0]}" w:space="0" w:color="{e[k][1]}"/>' for k in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV') if k in e)
def cell(w, body, ground='', border='', pad=None, v='top', span=1):
    m = f'<w:tcMar><w:top w:w="{pad[0]}" w:type="dxa"/><w:bottom w:w="{pad[1]}" w:type="dxa"/></w:tcMar>' if pad else ''
    return (f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>{f"""<w:gridSpan w:val="{span}"/>""" if span > 1 else ""}{f"<w:tcBorders>{border}</w:tcBorders>" if border else ""}'
            f'{f"""<w:shd w:val="clear" w:color="auto" w:fill="{ground}"/>""" if ground else ""}{m}<w:vAlign w:val="{v}"/></w:tcPr>{"".join(body) if isinstance(body, (list, tuple)) else body}</w:tc>')
def row(cells, head=False, height=0, rule='atLeast', split=False):
    return f'<w:tr><w:trPr>{'' if split else '<w:cantSplit/>'}{f"""<w:trHeight w:val="{height}" w:hRule="{rule}"/>""" if height else ""}{"<w:tblHeader/>" if head else ""}</w:trPr>{"".join(cells)}</w:tr>'
def grid(widths, rows, border='', pad=(0, 0), ind=0):
    return (f'<w:tbl><w:tblPr><w:tblW w:w="{sum(widths)}" w:type="dxa"/><w:tblInd w:w="{ind}" w:type="dxa"/>{f"<w:tblBorders>{border}</w:tblBorders>" if border else ""}<w:tblLayout w:type="fixed"/>'
            f'<w:tblCellMar><w:top w:w="{pad[0]}" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="{pad[1]}" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>'
            f'<w:tblGrid>{"".join(f"""<w:gridCol w:w="{w}"/>""" for w in widths)}</w:tblGrid>{"".join(rows)}</w:tbl>')
def frame(colour, size=6): return edge(**{k: (size, colour) for k in ('top', 'left', 'bottom', 'right')})
def joint(colour, side): return edge(**{k: (12 if k == side else 4, colour) for k in ('top', 'left', 'bottom', 'right')})      # two cells that must look like one
def share(n, width=WIDTH): return [width // n] * (n - 1) + [width - width // n * (n - 1)]
def several(x): return list(x) if isinstance(x, (list, tuple)) else [x]

# ───────────────────────── PARTS ─────────────────────────
def head(source, name='Company name', address='Company address', registration='Company registration', logo='Company logo'):
    """Blue band, company at the left, logo at the right. Two papers have no company fields: head(None) is the band alone."""
    if not source: return grid([WIDTH], [row([cell(WIDTH, space(100), BRAND)], height=100, rule='exact')]) + space(GAP_TITLE)
    a = [7306, 2900]; m = lambda f: f'#{{{source}.{f}[S]}}'
    return (grid(a, [row([cell(WIDTH, space(100), BRAND, span=2)], height=100, rule='exact'),
                     row([cell(a[0], [p('Company', m(name)), p('Company line', m(address)), p('Company line', m(registration))], pad=(190, 0)),
                          cell(a[1], p('Company line', f'#{{{source}.{logo}[S]$[45*18_auto]$}}', jc='right'), pad=(170, 0))])]) + space(GAP_TITLE))
def title(text, barcode='', stamp=''):
    """Kind of paper and its number; a paper for work carries at the right the barcode and when it was printed."""
    if not barcode and not stamp: return p('Paper title', text, keep=True) + space(GAP_SMALL)
    a = [6206, 4000]; return grid(a, [row([cell(a[0], p('Paper title', text)), cell(a[1], [p('Text', barcode, jc='right')] * bool(barcode) + [p('Foot', stamp, jc='right')] * bool(stamp))])]) + space(GAP_SMALL)
def facts(*rows):
    """Light box of equal columns, label above value. A fact: (label, value) or (label, value, further line)."""
    n = max(len(r) for r in rows); a = share(n); one = lambda f: [p('Label', f[0], left=PAD, right=IN), *(p('Fact', *several(x), left=PAD, right=IN) for x in f[1:])] if f else [p('Label')]
    last = len(rows) - 1; body = [row([cell(a[k], one(r[k] if k < len(r) else None), GROUND, pad=(120 if i == 0 else 50, 120 if i == last else 50)) for k in range(n)]) for i, r in enumerate(rows)]
    return grid(a, body, frame(LINE) + edge(insideV=(4, GROUND))) + space(GAP)      # insideV closes the white hairline between two cells on one ground
def parties(*blocks):
    """The receiver first, then the other addresses, always on the same three columns. A block: [label, name, line, …]; a line may be (mark, mark); a second ('label', value) in a block starts with '§'."""
    a = share(3); style = lambda k, x: ('Label', x[1:]) if isinstance(x, str) and x.startswith('§') else ('Name' if k == 1 else 'Address', x)
    def body(b):
        out = [p('Label', b[0], right=200)]
        for k, x in enumerate(b[1:], 1):
            s, x = style(k, x); s = 'Name' if k > 1 and isinstance(b[k - 1], str) and b[k - 1].startswith('§') else s; x = several(x); out.append(p(s, *[y for z in x for y in (z, FOLD)][:-1], right=200))
        return out
    return grid(a, [row([cell(a[k], body(blocks[k]) if k < len(blocks) and blocks[k] else p('Label')) for k in range(3)])]) + space(GAP)
def address(rel, name=None, phone=True, more=()):
    f = lambda x: f'#{{{rel}.{x}[S]}}'
    return [name or f'#{{{rel}[S]}}', f('Street'), f('Street 2'), (f('ZIP'), f('City')), f('State'), f('Country'), *([f('Phone')] if phone else []), *more]
def lines(columns, small=False, total=None, heading='', write=0):
    """The table of a paper. A column: (header, mark or [marks], width or 0 = the rest, 'l' | 'r' | 'c', style). total: the sum row of a report, one text per column. write: least height of a row, where figures are written in by hand."""
    rest = WIDTH - sum(c[2] for c in columns); a = [c[2] or rest for c in columns]; n = len(a) - 1; jc = {'l': '', 'r': 'right', 'c': 'center'}
    ind = lambda k: {'left': PAD if k == 0 or columns[k][0] == 'Taxes' else IN, 'right': PAD if k == n else IN}; st = lambda c: c[4] if len(c) > 4 else 'Cell small' if small else 'Cell'
    v = (45, 45) if small else (80, 80)
    rows = [row([cell(a[k], p('Column', c[0], jc=jc[c[3]], keep=True, **ind(k)), GROUND, edge(bottom=(8, BRAND)), v='bottom') for k, c in enumerate(columns)], head=True),
            row([cell(a[k], [p(st(c), x, jc=jc[c[3]], **ind(k)) for x in several(c[1])], '', edge(bottom=(2 if BLACK else 4, LINE)), v='center' if write else 'top') for k, c in enumerate(columns)], height=write)]
    if total: rows.append(row([cell(a[k], p('Column', x, jc=jc[columns[k][3]], **ind(k)), GROUND, edge(top=(8, BRAND), bottom=(4, LINE))) for k, x in enumerate(total)]))
    return (p('Heading', heading, keep=True) if heading else '') + grid(a, rows, pad=v) + space(GAP_TABLE)
SUMS = [2640, 2500]                                              # label, amount: the block ends where the amounts of the table end
def closing(sums, notes=(), bank=(), scan=None):
    """The sums at the right, the total white on blue: they stand directly under the lines and are never torn apart; terms of payment and delivery at the left of them.
    What follows the total (payments, amount due, amounts in ringgit), the bank lines and the code to scan are a second block that may go to the next page. A sum: ('sum' | 'total' | 'due', label, amount)."""
    cut = next(k for k, s in enumerate(sums) if s[0] == 'total') + 1
    return beside(sums[:cut], notes) + (space(100) + beside(sums[cut:], bank, scan, split=True) if sums[cut:] or bank or scan else '') + space(GAP)
def beside(sums, notes, scan=None, split=False):
    w = sum(SUMS); left = WIDTH - w; rows = []
    for k, (kind, a, b) in enumerate(sums):
        st, g, v = {'sum': ('Sum', '', (0, 0)), 'due': ('Due', '', (30, 0)), 'total': ('Total', BRAND, (120, 120))}[kind]; v = (0, 60) if kind == 'sum' and k + 1 < len(sums) and sums[k + 1][0] == 'total' else v
        rows.append(row([cell(SUMS[0], p(st, a, left=PAD, right=IN), g, joint(g, 'right') if g else '', pad=v, v='center' if g else 'top'), cell(SUMS[1], p(st, b, left=IN, right=PAD, jc='right'), g, joint(g, 'left') if g else '', pad=v, v='center' if g else 'top')]))
    code = [space(80), grid([1830, left - 1830], [row([cell(1830, p('Text', scan[0])), cell(left - 1830, p('Label', scan[1], right=300), v='center')])]), space(20)] if scan else [p('Text')]
    return grid([left, w], [row([cell(left, [p('Text', x, right=300) for x in notes] + code), cell(w, (grid(SUMS, rows) if rows else '') + space(20))], split=split)])
def pairs(*rows):
    """Lines of a report that have no columns: text at the left, amount at the right."""
    a = [WIDTH - 1700, 1700]; return grid(a, [row([cell(a[0], p('Cell', x, left=PAD, right=IN), '', edge(bottom=(4, LINE))), cell(a[1], p('Cell', y, jc='right', left=IN, right=PAD), '', edge(bottom=(4, LINE)))]) for x, y in rows], pad=(80, 80)) + space(GAP_TABLE)
def heading(text): return p('Heading', text, keep=True)
def text(*marks): return ''.join(p('Text', *several(m)) for m in marks)
def box(label, content='', height=900, ground=''):
    """A framed box: a note, an instruction, or room to write by hand."""
    return grid([WIDTH], [row([cell(WIDTH, [*([p('Label', label, left=PAD, right=PAD)] if label else []), *(p('Text', x, left=PAD, right=PAD) for x in several(content))], ground)], height=height)], frame(LINE), (90, 90)) + space(GAP_SMALL)
def sign(date=('Date', ''), signature=('Signature', ''), name=('Name', '')):
    """Every paper for work ends with the same three fields: name, date, signature."""
    a = [3402, 2902, 3902]; e = frame(LINE)
    return grid(a, [row([cell(a[k], [p('Label', f[0], left=PAD, right=IN), p('Fact', f[1], left=PAD, right=IN)], '', e) for k, f in enumerate((name, date, signature))], height=1450)], '', (90, 60)) + space(GAP_SMALL)
def foot(mark):
    return p('Foot', mark, '<w:r><w:tab/></w:r>', 'Page ', FIELD('PAGE'), ' of ', FIELD('NUMPAGES'), extra=f'<w:pBdr><w:top w:val="single" w:sz="4" w:space="6" w:color="{LINE}"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="{WIDTH}"/></w:tabs>')

# ───────────────────────── PAPERS ─────────────────────────
def money(cur, amount): return f'#{{{cur}}}\u00a0#{{{amount}}}'      # the currency never parts from its amount
QTY, UNIT, PRICE, DISC, TAX, AMOUNT = 920, 930, 1350, 720, 870, 1580      # RM 1,234,567.00 stands on one line
def priced(rel, cur, price_cur=None, tax=''):
    m = lambda f: f'#{{{rel}.{f}}}'
    return lines([('Description', m('Printed label'), 0, 'l'), ('Quantity', m('Printed Quantity'), QTY, 'r'), ('Unit', m('Unit'), UNIT, 'l'), ('Unit Price', money(f'{rel}.{price_cur or cur}', f'{rel}.Printed Unit Price'), PRICE, 'r'),
                  ('Disc.%', m('Printed Discount'), DISC, 'r'), ('Taxes', m('Taxes') + tax, TAX, 'l'), ('Amount', money(f'{rel}.{cur}', f'{rel}.Printed Amount'), AMOUNT, 'r')])
def order(name, date, expiry=True):
    F = [(date, '#{Quotation/Order Date}')] + ([('#{Printed expiration label}', '#{Printed expiration}')] if expiry else []) + [('Salesperson', '#{Salesperson}'), ('Your Reference', '#{Customer Reference}')]
    return [head('Warehouse'), title(f'{name} #{{Number}}'), facts(F),
            parties(['Customer', *address('Customer', phone=False)], ['Invoicing Address', *address('Invoice Address')], ['Delivery Address', *address('Delivery Address')]),
            priced('Lines for the customer', 'Printed currency', 'Printed price currency', '#{Lines for the customer.Printed section taxes}'),
            closing([('sum', 'Untaxed Amount', money('Printed currency', 'Untaxed Amount')), ('sum', '#{Printed tax lines}', '#{Printed tax amounts}'), ('total', 'Total', money('Printed currency', 'Total'))],
                    ['#{Printed payment terms}', '#{Printed trade term}', '#{Printed shipping description}']),
            heading('#{Printed terms heading}'), text('#{Terms and conditions}')], '#{Warehouse.Company footer[S]}'
def invoice():
    C = 'Customer / Vendor'
    return [head('Journal'), title('#{Printed title}'),
            facts([('#{Printed date label}', '#{Invoice Date}'), ('#{Printed due date label}', '#{Printed due date}'), ('#{Printed source label}', '#{Source Document}'), ('#{Printed reference label}', '#{Printed reference}')]),
            parties(['Customer', *address(C, phone=False, more=['#{Printed customer SST}'])], ['Invoicing Address', *address(C)], ['Delivery Address', *address('Delivery Address')]),
            priced('Lines for the customer', 'Printed currency', 'Printed price currency', '#{Lines for the customer.Printed section taxes}'),
            closing([('sum', 'Untaxed Amount', money('Printed currency', 'Untaxed Amount')), ('sum', '#{Printed tax lines}', '#{Printed tax amounts}'), ('total', 'Total', money('Printed currency', 'Total')),
                     ('sum', '#{Printed payments}', '#{Printed payment amounts}'), ('due', '#{Printed amount due label}', '#{Printed amount due}'), ('sum', '#{Printed ringgit labels}', '#{Printed ringgit amounts}')],
                    ['#{Printed payment terms}', '#{Printed trade term}'], ['#{Printed payment communication}', '#{Printed instalments}', '#{Printed fiscal notes}'], ('#{[qrcode]MyInvois QR Link$[30*30]$}', '#{Printed QR caption}')),
            text('#{Terms and Conditions}')], '#{Journal.Company footer[S]}'
def receipt():
    I = lambda f: f'#{{Invoices.{f}}}'; H = lambda k: f'#{{Printed heading {k}}}'
    return [head('Journal'), title('#{Printed title} #{Number}'), facts([('Payment Date', '#{Date}'), ('#{Printed method label}', '#{Payment Method.Name[S]}'), ('#{Printed memo label}', '#{Memo}')]),
            parties(['#{Printed partner label}', *address('Customer/Vendor', phone=False)]),
            lines([(H(1), I('Invoice Date'), 1500, 'l'), (H(2), I('Number'), 2200, 'l'), (H(3), I('Customer Reference'), 0, 'l'), (H(4), money('Invoices.Printed currency', 'Invoices.Total'), AMOUNT, 'r'),
                   (H(5), money('Invoices.Printed currency', 'Invoices.Amount Paid'), AMOUNT, 'r'), (H(6), money('Invoices.Printed currency', 'Invoices.Amount Due'), AMOUNT, 'r')]),
            closing([('total', 'Payment Amount', money('Printed currency', 'Amount'))])], '#{Journal.Company footer[S]}'
def statement():
    L = lambda f: f'#{{Lines.{f}}}'; A = ['Not Due', '1 to 30 Days', '31 to 60 Days', '61 to 90 Days', 'Over 90 Days', 'Total Due (MYR)']
    return [head('Journal'), title('#{Type}'), facts([('Date', '#{Date}'), ('Overdue', '#{Overdue}')]), parties(['Customer', *address('Customer', phone=False)]), text('#{Message}'), space(GAP_SMALL),
            lines([('Date', L('Date'), 1150, 'l'), ('Number', L('Number'), 1800, 'l'), ('Reference', L('Reference'), 0, 'l'), ('Due Date', L('Due Date'), 1150, 'l'), ('Days Overdue', L('Days Overdue'), 1250, 'r'), ('Amount', L('Printed amount'), AMOUNT, 'r'), ('Amount Due', L('Printed amount due'), AMOUNT, 'r')]),
            closing([('total', 'Total Due', '#{Total Due}')]), lines([(a, f'#{{{a}}}', 1701, 'r') if k else (a, f'#{{{a}}}', 0, 'r') for k, a in enumerate(A)], heading='What is open, by how long it is past its due date (MYR)'), text('#{Note}')], '#{Journal.Company footer[S]}'
def purchase():
    return [head('Deliver To'), title('#{Printed title} #{Order Reference}'),
            facts([('#{Printed date label}', '#{Printed date}'), ('#{Printed arrival label}', '#{Printed arrival}'), ('#{Printed buyer label}', '#{Buyer}'), ('#{Printed reference label}', '#{Vendor Reference}'), ('#{Printed incoterm label}', '#{Incoterm.Code[S]}')]),
            parties(['Vendor', *address('Vendor', more=['#{Printed vendor tax ID}'])], ['#{Printed shipping heading}', *address('Dropship Address')]), priced('Order Lines', 'Printed currency'),
            closing([('sum', 'Untaxed Amount', money('Printed currency', 'Untaxed Amount')), ('sum', 'Taxes', money('Printed currency', 'Taxes')), ('total', 'Total', money('Printed currency', 'Total'))], ['#{Printed payment terms}']),
            text('#{Terms and Conditions}')], '#{Deliver To.Company footer[S]}'
def rfq():
    L = lambda f: f'#{{Order Lines.{f}}}'
    return [head('Deliver To'), title('Request for Quotation #{Order Reference}'), facts([('#{Printed arrival label}', '#{Printed arrival}'), ('#{Printed incoterm label}', '#{Incoterm.Code[S]}')]),
            parties(['Vendor', *address('Vendor', more=['#{Printed vendor tax ID}'])], ['#{Printed shipping heading}', *address('Dropship Address', more=['#{Printed ship date}'])]),
            lines([('Description', L('Printed label'), 0, 'l'), ('Quantity', L('Printed Quantity'), 1500, 'r'), ('Unit', L('Unit'), 1500, 'l')]), text('#{Terms and Conditions}')], '#{Deliver To.Company footer[S]}'
PRINTED = 'Printed #{ptime$[dd/MM/yyyy hh:mm tt]$}'; SLIP = '#{[barcode]name$[60*14]$}'
def slip(kind):
    M = lambda f: f'#{{move_line_ids.{f}}}'; out = kind == 'Delivery Slip'
    nr = ('#', M('sequencenumber'), 500, 'l'); prod = ('Product', M('product_id'), 0, 'l'); lot = ('Lot/Serial Number', M('lot_id'), 1750, 'l'); unit = ('Unit', M('product_uom_id'), 970, 'l')
    if out:
        F = facts([('Shipping date', '#{date_done}'), ('Order (source document)', '#{origin}'), ('Sales order', '#{sale_id[S]}', '#{Sales Order.Printed trade term[S]}'), ('Status', '#{state}')],
                  [('Scheduled date', '#{scheduled_date}'), ('Operation type', '#{picking_type_id[S]}'), ('From', '#{location_id[S]}'), ('Remaining quantities in', '#{x_inventory_backorder[S]}')])
        T = lines([nr, prod, lot, ('Package', M('result_package_id'), 1350, 'l'), ('Ordered', M('x_ordered_print'), 950, 'r'), ('Delivered', M('quantity'), 1150, 'r', 'Cell big'), unit], heading='Products')
        return [head('Operation Type'), title(f'{kind} #{{name}}', SLIP, PRINTED), F, parties(['Customer / delivery address', *address('Contact', '#{partner_id[S]}')], ['Carrier', '#{carrier_id[S]}', '§Tracking reference', '#{carrier_tracking_ref}'], ['Weight', '#{weight}']),
                T, box('Notes', '#{note}'), sign(('Validated on', '#{date_done}'), ('Signature', '#{signature$[48*20]$}'))], '#{Operation Type.Company footer[S]}'
    F = facts([('Date', '#{date_done}'), ('Source document', '#{origin}'), ('Return of', '#{return_id[S]}'), ('Status', '#{state}')], [('Operation type', '#{picking_type_id[S]}'), ('From', '#{location_id[S]}'), ('To', '#{location_dest_id[S]}')])
    return [head('Operation Type'), title(f'{kind} #{{name}}', SLIP, PRINTED), F, parties(['Contact', *address('Contact', '#{partner_id[S]}')]), lines([nr, prod, lot, ('Quantity', M('quantity'), 1150, 'r', 'Cell big'), unit], heading='Products'),
            box('', ['Please put this slip inside the return parcel, so that it can be matched to #{name}.', '#{Operation Type.Printed return note[S]}'], 0, GROUND), box('Return reason / notes', '#{note}'), sign(('Validated on', '#{date_done}'), ('Signature', '#{signature$[48*20]$}'))], '#{Operation Type.Company footer[S]}'
def repair():
    P = lambda f: f'#{{Parts.{f}}}'
    return [head('Operation Type'), title('Repair Order #{Repair Reference}', '#{[barcode]Repair Reference$[62*14]$}'), facts([('Scheduled Date', '#{Scheduled Date}'), ('#{Printed responsible label}', '#{Responsible}'), ('Status', '#{Status}'), ('Warranty', '#{Printed warranty}')]),
            parties(['#{Printed customer label}', '#{Customer[S]}'], ['Product', '#{Product to Repair[S]}'], ['Quantity', ('#{Product Quantity}', '#{Unit[S]}')]), heading('#{Printed fault heading}'), text('#{Repair Description}'), space(GAP_SMALL),
            lines([('', P('Type'), 1500, 'l'), ('Description', P('Product'), 0, 'l'), ('Quantity', P('Demand'), 1300, 'r', 'Cell big'), ('Unit', P('Unit'), 1300, 'l')], heading='Parts'), heading('#{Printed notes heading}'), text('#{Internal Notes}'), space(GAP_SMALL),
            box('Work done', '', 1700), sign()], '#{Operation Type.Company footer[S]}'
WORK = 'Operation Type'; ROOM = lambda: box('Work done', '', 1700); COMPANY = ('Company', 'Company Name', 'Printed address', 'Printed registration', 'Logo')
def picking():
    X = lambda f: f'#{{x_lines_qty.{f}}}'; B = lambda f, s: f'#{{[barcode]x_lines_qty.{f}$[{s}]$}}'
    return [head(WORK), title('Picking Operations #{name}', SLIP, PRINTED), facts([('Scheduled date', '#{scheduled_date}'), ('Source document', '#{origin}'), ('Responsible', '#{user_id}'), ('Status', '#{state}')], [('Operation type', '#{picking_type_id[S]}'), ('From', '#{location_id[S]}'), ('To', '#{location_dest_id[S]}')]),
            parties(['Contact', '#{partner_id[S]}']), text('#{x_instructions_print}'),
            lines([('Product', [X('product_id'), B('x_barcode_print', '42*7')], 0, 'l'), ('Quantity', X('quantity') + ' ' + X('product_uom_id'), 1500, 'r', 'Cell big'), ('From', [X('location_id'), X('package_id')], 1750, 'l'), ('To', [X('location_dest_id'), X('result_package_id')], 1650, 'l'), ('Lot/Serial Number', [X('lot_id'), B('lot_id', '34*7')], 2200, 'l')], heading='Products'),
            box('Instructions', '#{picking_warning_text}', 0, GROUND), box('Notes', '#{note}'), sign()], '#{Operation Type.Company footer[S]}'
def reception():
    M = lambda f: f'#{{move_line_ids.{f}}}'; A = lambda f: f'#{{x_alloc_labels.{f}}}'
    return [head(WORK), title('Reception Report #{name}', SLIP, PRINTED), facts([('Received on', '#{date_done}'), ('Source document', '#{origin}'), ('Backorder of', '#{backorder_id[S]}'), ('Status', '#{state}')], [('Scheduled date', '#{scheduled_date}'), ('Operation type', '#{picking_type_id[S]}'), ('Received into', '#{location_dest_id[S]}')]),
            parties(['Vendor', '#{partner_id[S]}']),
            lines([('#', M('sequencenumber'), 500, 'l'), ('Product', M('product_id'), 0, 'l'), ('Lot/Serial Number', M('lot_id'), 1600, 'l'), ('Put away to', M('location_dest_id'), 1650, 'l'), ('Package', M('result_package_id'), 1300, 'l'), ('Quantity', M('quantity'), 1100, 'r', 'Cell big'), ('Unit', M('product_uom_id'), 970, 'l')], heading='Products'),
            lines([('Transfer', A('picking_id'), 2600, 'l'), ('Product', A('product_id'), 0, 'l'), ('Quantity', A('x_alloc_qty'), 1100, 'r', 'Cell big'), ('Unit', A('product_uom'), 970, 'l')], heading='For waiting transfers'),
            box('Notes', '#{note}'), sign(('Validated on', '#{date_done}'), ('Signature', '#{signature$[48*20]$}'))], '#{Operation Type.Company footer[S]}'
def packages():
    M = lambda f: f'#{{move_line_ids.{f}}}'
    return [head(WORK), title('Packages #{name}', SLIP, PRINTED), facts([('Scheduled date', '#{scheduled_date}'), ('Source document', '#{origin}'), ('Status', '#{state}')]), parties(['Contact', '#{partner_id[S]}']),
            lines([('Package', [M('result_package_id'), '#{[barcode]move_line_ids.result_package_id$[46*11]$}'], 3000, 'l'), ('Product', M('product_id'), 0, 'l'), ('Lot/Serial Number', M('lot_id'), 1750, 'l'), ('Quantity', M('quantity') + ' ' + M('product_uom_id'), 1700, 'r', 'Cell big')], heading='Contents'), sign()], '#{Operation Type.Company footer[S]}'
def count():
    Q = lambda f: f'#{{x_location_stock_query.{f}}}'
    return [head(None), title('Inventory Count Sheet', '', PRINTED), facts([('Next inventory', '#{next_inventory_date}'), ('Location', '#{complete_name}'), ('Barcode', '#{barcode}')]),
            lines([('Location', Q('location_id'), 2100, 'l'), ('Product', Q('product_id'), 0, 'l'), ('Lot/Serial Number', Q('lot_id'), 1750, 'l'), ('Package', Q('package_id'), 1400, 'l'), ('Counted', Q('product_uom_id'), 1900, 'r')], heading='Products', write=560), sign(name=('Counted by', ''))], ''
def batch():
    T = lambda f: f'#{{picking_ids.{f}}}'; X = lambda f: f'#{{x_lines_qty.{f}}}'; B = lambda f, s: f'#{{[barcode]{f}$[{s}]$}}'
    return [head(WORK), title('Batch Transfer #{name}', SLIP, PRINTED), facts([('Scheduled date', '#{scheduled_date}'), ('Responsible', '#{user_id}'), ('Operation type', '#{picking_type_id[S]}'), ('Status', '#{state}')]),
            lines([('Transfer', T('name'), 1750, 'l'), ('Barcode', B('picking_ids.name', '50*8'), 3050, 'l'), ('Contact', T('partner_id'), 0, 'l'), ('Status', T('state'), 1150, 'l'), ('Scheduled date', T('scheduled_date'), 1450, 'l')], heading='Transfers'),
            lines([('Product', [X('product_id'), B('x_lines_qty.x_barcode_print', '40*7')], 0, 'l'), ('Quantity', X('quantity') + ' ' + X('product_uom_id'), 1500, 'r', 'Cell big'), ('Transfer', X('picking_id'), 1650, 'l'), ('From / To', [X('location_id'), X('location_dest_id'), X('result_package_id')], 1850, 'l'), ('Lot/Serial Number', [X('lot_id'), B('x_lines_qty.lot_id', '36*7')], 2300, 'l')], heading='Detailed operations'),
            sign()], '#{Operation Type.Company footer[S]}'
def production():
    O = lambda f: f'#{{Work Orders.{f}}}'; K = lambda f: f'#{{Components.{f}}}'; H = lambda k: f'#{{Printed operations heading{k}}}'
    return [head(WORK), title('Production Order #{Reference}', '#{[barcode]Reference$[62*14]$}'), facts([('Start', '#{Start}'), ('#{Printed responsible label}', '#{Responsible}'), ('#{Printed source label}', '#{Source}'), ('Status', '#{State}')], [('#{Printed date label}', '#{Printed date}'), ('#{Printed deadline label}', '#{Deadline}')]),
            parties(['Product', '#{Product[S]}'], ['#{Printed quantity label}', ('#{Printed quantity}', '#{Unit[S]}')]),
            lines([('Products', K('Product'), 0, 'l'), ('To Consume', K('To Consume'), 1300, 'r', 'Cell big'), ('#{Printed used heading}', K('Quantity'), 1300, 'r', 'Cell big'), ('Unit', K('Unit'), 1000, 'l'), ('Product Barcode', '#{[barcode]Components.Product Barcode$[38*9]$}', 2500, 'l')], heading='Components'),
            lines([(H(' 1'), O('Work Order'), 0, 'l'), (H(' 2'), O('Work Center'), 2700, 'l'), (H(' 3'), O('Expected Duration'), 1800, 'r'), (H(' 4'), O('Real Duration'), 2300, 'r')], heading=H('')), ROOM(), sign()], '#{Operation Type.Company footer[S]}'
def work():
    K = lambda f: f'#{{Components.{f}}}'; M = lambda f: f'#{{Manufacturing Order{f}[S]}}'
    return [head(None), title('Work Order #{Work Order}', '#{[barcode]Manufacturing Order.Reference[S]$[62*14]$}'), facts([('Work Center', '#{Work Center[S]}'), ('Expected Duration', '#{Expected Duration} minutes'), ('Responsible', M('.Responsible')), ('Manufacturing Order', M('')), ('Status', '#{Status}')]),
            parties(['Finished Product', M('.Product')], ['Quantity to Produce', ('#{Quantity}', M('.Unit'))]),
            lines([('Products', K('Product'), 0, 'l'), ('To Consume', K('Demand'), 1400, 'r', 'Cell big'), ('Unit', K('Unit'), 1200, 'l'), ('Product Barcode', '#{[barcode]Components.Product Barcode$[38*9]$}', 2500, 'l')], heading='Components'), ROOM(), sign()], ''
def expense():
    return [head('Employee'), title('Expense Report'), facts([('Date', '#{Expense Date}'), ('Employee', '#{Employee[S]}'), ('Approver', '#{Manager}'), ('Paid by', '#{Paid By}')]),
            lines([('Date', '#{Expense Date}', 1250, 'l'), ('Name', '#{Description}', 0, 'l'), ('Category', '#{Category[S]}', 1700, 'l'), ('Unit Price', '#{Unit Price}', 1250, 'r'), ('Quantity', '#{Quantity}', QTY, 'r'), ('Taxes', '#{Included taxes}', 1000, 'l'), ('Subtotal', '#{Total}', AMOUNT, 'r')]),
            closing([('sum', 'Untaxed Amount', money('Currency', 'Untaxed Amount')), ('sum', 'Taxes', money('Currency', 'Tax')), ('total', 'Total', money('Currency', 'Total'))]), text('#{Attachments$[420*auto]$}')], '#{Employee.Company footer[S]}'
def timesheet():
    L = lambda f: f'#{{Hours.{f}}}'
    return [head(*COMPANY), title('Timesheet #{Project[S]}'), facts([('From', '#{From}'), ('To', '#{To}')]), parties(['Customer', '#{Project.Customer[S]}']),
            lines([('Date', L('Date'), 1300, 'l'), ('Employee', L('Employee'), 2200, 'l'), ('Task', L('Task'), 2400, 'l'), ('Description', L('Description'), 0, 'l'), ('Hours', L('Quantity'), 1100, 'r')]), closing([('total', 'Total Hours', '#{Hours Recorded}')])], '#{Company.Printed footer[S]}'
def report(rel, cols, total=None, small=False, facts_more=(), after=''):
    """All accounting reports: company, name with the period, when it was worked out, one table, its sum row."""
    F = lambda f: f if f.startswith('#') else f'#{{{rel}.{f}}}'
    return [head(*COMPANY), title('#{Name}'), facts([('Computed on', '#{Computed On}')], *([facts_more] if facts_more else [])), text('#{Message}'), space(GAP_SMALL), lines([(h, F(f), w, jc) for h, f, w, jc in cols], small=small, total=total), after], ''
def reports():
    n = lambda *names, w=1500: [(h, h, w, 'r') for h in names]; T = lambda *f: ['Total'] + [f'#{{Total {x}}}' for x in f]; age = ('At Date', '1-30', '31-60', '61-90', '91-120', 'Older')
    return {'6b2ac94cc936918a141d61be': lambda: report('Ledger Lines', [('Account', 'Name', 0, 'l'), ('Date', 'Date', 1100, 'l'), ('Entry', 'Number', 1850, 'l'), *n('Debit', 'Credit', w=1300), ('Balance', 'Running Balance', 1300, 'r')], small=True),
            '6b18eff0011dd56a37eeb543': lambda: report('Lines', [('', 'Name', 0, 'l'), *n('Balance', w=1700)]),
            '6b2ac652241586ad3b568e52': lambda: report('Compared Lines', [('', 'Name', 0, 'l'), *n('Balance', 'Change', 'Comparison 1', 'Comparison 2', 'Comparison 3', w=1400)], small=True, facts_more=[('Compared with', '#{Comparison Periods}')]),
            '6b18f01d011dd56a37eeb545': lambda: report('Return Lines', [('', 'Name', 0, 'l'), ('Taxable Value', 'Taxable Sales', 1700, 'r'), ('Tax', 'Tax Payable', 1700, 'r')], after=pairs(*[(x, f'#{{{x}}}') for x in ('Service Tax Deduction (13c)', 'Adjustment under Sales Tax Deduction (13A)', 'Penalty Amount (15)')])),
            '6b18f013580e128fc5f7dd2d': lambda: report('Aged Balances', [('Partner', 'Name', 0, 'l'), *n(*age, 'Total', w=1140)], T(*age, 'Open'), small=True),
            '6b18f008200fec7681f9938b': lambda: report('Balances', [('Partner', 'Name', 0, 'l'), *n('Initial Balance', 'Debit', 'Credit'), ('Balance', 'End Balance', 1500, 'r')], T('Initial Balance', 'Debit', 'Credit', 'End Balance')),
            '6b18effc200fec7681f99389': lambda: report('Balances', [('Account', 'Name', 0, 'l'), *n('Initial Balance', 'Debit', 'Credit', 'End Balance')], T('Initial Balance', 'Debit', 'Credit', 'End Balance'))}
def till():
    """The receipt of the till: the same order of parts on one narrow column."""
    C = lambda f: f'#{{Company.{f}[S]}}'; L = lambda f: f'#{{POS Order Lines.{f}}}'; a = [2582, 1500]; rule = lambda s: edge(top=(s, INK), bottom=(s, INK))
    two = lambda st, x, y, b='', v=(20, 20): row([cell(a[0], p(st, x, right=IN), '', b, pad=v), cell(a[1], p(st, y, jc='right'), '', b, pad=v)])
    return [p('Text', '#{Company.Logo[S]$[40*14_auto]$}'), p('Company', C('Company Name')), p('Company line', '#{Session.POS Configuration[S]}'), p('Company line', C('Street'), FOLD, C('Street 2')), p('Company line', C('ZIP'), FOLD, C('City')), p('Company line', 'Tel: ' + C('Phone')), p('Company line', C('Email')), p('Company line', 'Tax ID: ' + C('Tax ID')),
            p('Company line', '#{Session.Receipt Header[S]}'), space(GAP), p('Paper title', 'Ticket #{Order Reference}'), space(60), p('Company line', '#{Order Date}'), p('Company line', 'Served by: #{Cashier}'), p('Fact', '#{Customer[S]}'), p('Company line', '#{Customer.Tax ID[S]}'), space(GAP_SMALL),
            lines([('Qty', L('Quantity'), 500, 'l'), ('Item', [L('Printed mark') + L('Product'), L('Printed price') + L('Printed note')], 0, 'l'), ('Disc.%', L('Discount (%)'), 640, 'r'), ('Amount', L('Printed amount'), 1000, 'r')], small=True), p('Text', '#{Customer Note}'),
            grid(a, [two('Cell', 'Subtotal', '#{Untaxed Amount}'), two('Cell', 'Taxes#{Printed rounding label}', '#{Taxes}#{Printed rounding}'), two('Total', 'Total', '#{Printed total}', rule(12), (60, 60))]), space(80), grid(a, [two('Cell', '#{POS Payments.Payment Method}', '#{POS Payments.Amount}')]), space(20),
            grid(a, [two('Cell', 'Change', '#{Change Given}'), two('Cell', 'Total Items', '#{Total Items}')]), space(GAP_SMALL), grid([1550, 2532], [row([cell(1550, p('Text', '#{[qrcode]Link of the e-invoice request$[24*24]$}')), cell(2532, p('Label', '#{Printed e-invoice request}'), v='center')])]), space(GAP_SMALL), p('Company line', '#{Session.Receipt Footer[S]}')], None
till.page = ROLL
PAPERS = {
    '6ab2badf7903a53029f5b5be': lambda: order('Quotation', 'Quotation Date'),
    '6ab2bb577903a53029f5b5c0': lambda: order('Sales Order', 'Order Date', expiry=False),
    '6ab258cd7903a53029f5ade7': lambda: order('#{Printed heading}', '#{Printed date name}'),
    '6b2bc03cc936918a141d6535': lambda: order('Pro Forma Invoice', 'Issued Date'),
    '6ab5c1d87903a53029f5c60c': invoice, '6b2abf14c47d1d4bfbd49ef8': receipt, '6b2ac5f7c936918a141d61ae': statement,
    '6b2a887fc936918a141d60e2': purchase, '6b2a886ec47d1d4bfbd49ee2': rfq,
    '6afbd93f54755e65f9adbb97': lambda: slip('Delivery Slip'), '6afbd98854755e65f9adbb99': lambda: slip('Return Slip'), '6b2ac7aac936918a141d61b1': repair,
    '6b29fd2dc936918a141d608b': picking, '6afbd969c329c1c5f0f75c8d': reception, '6b2a01d6c936918a141d608d': packages, '6b2a01d5241586ad3b568b95': count, '6b2a01c3c47d1d4bfbd499d0': batch,
    '6b2ac79e241586ad3b568e55': production, '6b2ac7b1c936918a141d61b3': work, '6b2b793a241586ad3b568f9f': expense, '6b2ac876c936918a141d61ba': timesheet, **reports(),
    '6b14e202580e128fc5f7d26c': till,
}

CHANGED = {'6b2a01d5241586ad3b568b95': (['#{ptime$[dd/MM/yyyy hh:mm tt]$}'], ['#{ptime$[yyyy-MM-dd HH:mm]$}'])}      # id: ([marks added], [marks left out]) when a paper gets or loses a field on purpose, for example a label that is a field

# ───────────────────────── FILE ─────────────────────────
def styles():
    fonts = f'<w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}" w:eastAsia="{FONT}" w:cs="{FONT}"/>'; out = []
    for name, (size, bold, colour, line, before, after) in STYLES.items():
        s, main = round((ON_ROLL.get(name, size) if BLACK else size) * 2), name == 'Text'; colour = '000000' if BLACK else colour
        out.append(f'<w:style w:type="paragraph" {"w:default=" + chr(34) + "1" + chr(34) if main else "w:customStyle=" + chr(34) + "1" + chr(34)} w:styleId="{sid(name)}"><w:name w:val="{"Normal" if main else "EMS " + name}"/>{"" if main else f"""<w:basedOn w:val="{sid("Text")}"/>"""}<w:qFormat/>'
                   f'<w:pPr><w:spacing w:before="{before * 20}" w:after="{after * 20}" w:line="{round(line * 240)}" w:lineRule="auto"/></w:pPr><w:rPr>{"<w:b/><w:bCs/>" if bold else ""}<w:color w:val="{colour}"/><w:sz w:val="{s}"/><w:szCs w:val="{s}"/></w:rPr></w:style>')
    return (f'{XML}<w:styles {NS}><w:docDefaults><w:rPrDefault><w:rPr>{fonts}<w:color w:val="{"000000" if BLACK else INK}"/><w:sz w:val="19"/><w:szCs w:val="19"/><w:lang w:val="en-GB" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
            f'{"".join(out)}<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>')
MARK = re.compile(r'#\{[^}]*\}|#\[\w+\]\{[^}]*\}|\{\{[^}]*\}\}|\$\[[^\]]*\]\$')
def marks(path):
    z = zipfile.ZipFile(path); c = collections.Counter()
    for n in z.namelist():
        if re.match(r'word/(document|header\d*|footer\d*)\.xml$', n):
            for q in re.findall(r'<w:p[ >].*?</w:p>', z.read(n).decode(), flags=re.S): c.update(MARK.findall(''.join(re.findall(r'<w:t(?: [^>]*)?>(.*?)</w:t>', q, flags=re.S))))
    return c
def build(i, name, folder='new'):
    use(getattr(PAPERS[i], 'page', A4)); parts, footer = PAPERS[i](); look = styles(); W = 'application/vnd.openxmlformats-officedocument.wordprocessingml.'; REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
    files = {'[Content_Types].xml': f'{XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
                 + ''.join(f'<Override PartName="/word/{a}.xml" ContentType="{W}{b}+xml"/>' for a, b in (('document', 'document.main'), ('styles', 'styles'), ('settings', 'settings'), ('footer1', 'footer'))) + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
             '_rels/.rels': f'{XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="{REL}officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>',
             'word/_rels/document.xml.rels': f'{XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join(f'<Relationship Id="rId{k}" Type="{REL}{t}" Target="{f}.xml"/>' for k, t, f in ((1, 'styles', 'styles'), (2, 'settings', 'settings'), (3, 'footer', 'footer1'))) + '</Relationships>',
             'word/document.xml': f'{XML}<w:document {NS}><w:body>{"".join(parts)}<w:sectPr>{'' if footer is None else '<w:footerReference w:type="default" r:id="rId3"/>'}<w:pgSz w:w="{PAPER[0]}" w:h="{PAPER[1]}"/><w:pgMar w:top="{TOP}" w:right="{SIDE}" w:bottom="{BOTTOM}" w:left="{SIDE}" w:header="{min(425, TOP)}" w:footer="{FOOT}" w:gutter="0"/></w:sectPr></w:body></w:document>',
             'word/footer1.xml': f'{XML}<w:ftr {NS}>{foot(footer or '')}</w:ftr>', 'word/styles.xml': look,
             'word/settings.xml': f'{XML}<w:settings {NS}><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>',
             'docProps/core.xml': f'{XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>{escape(name)}</dc:title></cp:coreProperties>'}
    if BLACK: files['word/document.xml'] = re.sub('|'.join((BRAND, DEEP, INK, SOFT, LINE)), '000000', re.sub(r'<w:shd [^>]*/>', '', files['word/document.xml']))
    use(A4); out = f'{HERE}/{folder}/{i}.docx'
    with zipfile.ZipFile(out + '.part', 'w', zipfile.ZIP_DEFLATED) as z:
        for n, x in files.items(): z.writestr(zipfile.ZipInfo(n, (2026, 12, 26, 0, 0, 0)), x, zipfile.ZIP_DEFLATED)
    a, b = marks(f'{HERE}/old/{i}.docx'), marks(out + '.part')
    more, less = CHANGED.get(i, ([], [])); a = a + collections.Counter(more) - collections.Counter(less)
    if a != b: os.remove(out + '.part'); sys.exit(f'{name}: marks differ. Missing {list((a - b).elements())}, new {list((b - a).elements())}')
    os.replace(out + '.part', out); return sum(b.values())
if __name__ == '__main__':
    N = {x[2]: x[1] for x in json.load(open(f'{HERE}/index.json'))}; todo = [i for i in PAPERS if not sys.argv[1:] or i in sys.argv[1:] or N[i] in sys.argv[1:]]
    os.makedirs(f'{HERE}/new', exist_ok=True); print(', '.join(f'{N[i]} {build(i, N[i])}' for i in todo), f'| {len(todo)} made (marks in each)')
